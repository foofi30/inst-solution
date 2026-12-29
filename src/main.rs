mod assistant;
mod calculations;
mod skills;

use axum::{
    extract::{Path, State},
    http::{header, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::Serialize;
use std::{net::SocketAddr, path::PathBuf, sync::Arc};

struct AppState {
    skills: Vec<skills::SkillMeta>,
    root_dir: PathBuf,
    http_client: reqwest::Client,
}

#[derive(Serialize)]
struct HealthResponse {
    status: &'static str,
    version: &'static str,
    skills_count: usize,
    llm_configured: bool,
    llm_model: Option<String>,
}

async fn api_health(State(state): State<Arc<AppState>>) -> Json<HealthResponse> {
    Json(HealthResponse {
        status: "ok",
        version: "V1",
        skills_count: state.skills.len(),
        llm_configured: assistant::llm_configured(),
        llm_model: assistant::llm_model(),
    })
}

async fn api_skills(State(state): State<Arc<AppState>>) -> Json<Vec<skills::SkillMeta>> {
    Json(state.skills.clone())
}

async fn api_skill_detail(
    State(state): State<Arc<AppState>>,
    Path(id): Path<String>,
) -> Response {
    match state.skills.iter().find(|s| s.id == id) {
        Some(s) => Json(s.clone()).into_response(),
        None => (StatusCode::NOT_FOUND, Json(serde_json::json!({ "error": "Skill not found" }))).into_response(),
    }
}

fn calc_result<T: Serialize>(res: Result<T, String>) -> Response {
    match res {
        Ok(data) => Json(data).into_response(),
        Err(msg) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "error": msg })),
        )
            .into_response(),
    }
}

async fn api_calc_scale(Json(req): Json<calculations::ScaleMaRequest>) -> Response {
    calc_result(calculations::scale_ma_to_pv(&req))
}

async fn api_calc_pv_to_ma(Json(req): Json<calculations::PvToMaRequest>) -> Response {
    calc_result(calculations::pv_to_ma(&req))
}

async fn api_calc_error(Json(req): Json<calculations::CalibrationErrorRequest>) -> Response {
    calc_result(calculations::calibration_error(&req))
}

async fn api_calc_dp_flow(Json(req): Json<calculations::DpFlowRequest>) -> Response {
    calc_result(calculations::dp_flow(&req))
}

async fn api_calc_level_dp(Json(req): Json<calculations::LevelDpRequest>) -> Response {
    calc_result(calculations::level_dp(&req))
}

async fn api_calc_pt100(Json(req): Json<calculations::Pt100Request>) -> Response {
    calc_result(calculations::pt100_convert(&req))
}

async fn api_calc_loop_r(Json(req): Json<calculations::LoopResistanceRequest>) -> Response {
    calc_result(calculations::loop_resistance(&req))
}

async fn api_calc_reliability(Json(req): Json<calculations::ReliabilityRequest>) -> Response {
    calc_result(calculations::reliability_kpis(&req))
}

async fn api_chat(
    State(state): State<Arc<AppState>>,
    Json(req): Json<assistant::ChatRequest>,
) -> Response {
    if req.message.trim().is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "error": "Message cannot be empty" })),
        )
            .into_response();
    }
    let resp = assistant::handle_chat(
        &state.http_client,
        &state.root_dir,
        &req,
        &state.skills,
    )
    .await;
    Json(resp).into_response()
}

async fn serve_static_file(state: &AppState, rel_path: &str) -> Response {
    if rel_path.contains("..") || rel_path.starts_with('/') {
        return (StatusCode::BAD_REQUEST, "Invalid path").into_response();
    }
    let full = state.root_dir.join("static").join(rel_path);
    match tokio::fs::read(&full).await {
        Ok(bytes) => {
            let content_type = match full.extension().and_then(|e| e.to_str()).unwrap_or("") {
                "html" => "text/html; charset=utf-8",
                "css" => "text/css; charset=utf-8",
                "js" => "application/javascript; charset=utf-8",
                "json" => "application/json; charset=utf-8",
                "svg" => "image/svg+xml",
                "png" => "image/png",
                _ => "application/octet-stream",
            };
            ([(header::CONTENT_TYPE, content_type)], bytes).into_response()
        }
        Err(_) => (StatusCode::NOT_FOUND, "Not found").into_response(),
    }
}

async fn index(State(state): State<Arc<AppState>>) -> Response {
    serve_static_file(&state, "index.html").await
}

async fn static_handler(
    State(state): State<Arc<AppState>>,
    Path(path): Path<String>,
) -> Response {
    serve_static_file(&state, &path).await
}

#[tokio::main]
async fn main() {
    let root_dir = std::env::current_dir().unwrap_or_else(|_| PathBuf::from("."));
    let loaded_skills = skills::load_skills(&root_dir);
    println!(
        "Loaded {} workspace skills from {}",
        loaded_skills.len(),
        root_dir.join(".agents/skills").display()
    );

    let http_client = assistant::build_http_client();
    if let Some(model) = assistant::llm_model() {
        println!("LLM API configured (model: {model})");
    } else {
        println!("LLM API not configured (running in local router mode)");
    }

    let state = Arc::new(AppState {
        skills: loaded_skills,
        root_dir,
        http_client,
    });

    let app = Router::new()
        .route("/", get(index))
        .route("/favicon.ico", get(|| async { StatusCode::NO_CONTENT }))
        .route("/static/{*path}", get(static_handler))
        .route("/api/health", get(api_health))
        .route("/api/skills", get(api_skills))
        .route("/api/skills/{id}", get(api_skill_detail))
        .route("/api/calc/scale", post(api_calc_scale))
        .route("/api/calc/pv-to-ma", post(api_calc_pv_to_ma))
        .route("/api/calc/error", post(api_calc_error))
        .route("/api/calc/dp-flow", post(api_calc_dp_flow))
        .route("/api/calc/level-dp", post(api_calc_level_dp))
        .route("/api/calc/pt100", post(api_calc_pt100))
        .route("/api/calc/loop-r", post(api_calc_loop_r))
        .route("/api/calc/reliability", post(api_calc_reliability))
        .route("/api/chat", post(api_chat))
        .with_state(state);

    let port: u16 = std::env::var("PORT")
        .ok()
        .and_then(|s| s.parse().ok())
        .unwrap_or(3000);
    let addr = SocketAddr::from(([0, 0, 0, 0], port));
    println!("INST SOLUTION listening on http://localhost:{port}");

    let listener = tokio::net::TcpListener::bind(addr)
        .await
        .expect("Failed to bind port");
    axum::serve(listener, app).await.expect("Server error");
}
