const SUPABASE_URL = "https://etniyczhnmkwjjtkwiqj.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_X6FuR5C-p75GBOkcYMIGcA_qCYvybEn";
const ALLOWED_DOMAIN = "dowoo-logis.com";

const TABLE_KO_LABELS = {
  "inbound.cargopay_orders": "(1) 카고페이 수집 데이터",
  "inbound.infonet_dispatches": "(2) 정보망 내부 업무 데이터 (당사 실배차)",
  "inbound.infonet_route_rates": "(3) 정보망 공유·시세 데이터 (통합 노선시세)",
  "inbound.market_route_daily_index": "(3) 정보망 공유·시세 데이터 (외부 3사 일간 시세지수)",
  "inbound.v_route_rate_compare": "(3) 정보망 공유·시세 데이터 (노선별 시세 비교 뷰)",
  "inbound.kakao_room_events": "(4) 카톡 공식 단톡방 대화·계근 데이터",
  "inbound.ftp_shipments": "제지사·화주 FTP 출고·계근 원천",
  "inbound.sejong_sheet_raw_rows": "세종 3대 기록시트 동기화 원본",
  "inbound.sejong_sheet_sync_runs": "세종 시트 동기화 실행 이력",
  "tx.orders": "통합 배차·정산 거래원장",
  "tx.order_missions": "운송 건별 할일·증빙 미션",
  "tx.order_messages": "오더 연계 수발신 메시지",
  "tx.order_evidences": "송장·계근표 증빙 보관함",
  "tx.order_evidence_links": "오더-증빙 매칭 링크",
  "tx.amendment_requests": "기마감 원장 정정 상신함",
  "tx.finance_granter_accounts": "그랜터 법인 계좌 잔액 마스터",
  "tx.finance_granter_ledger": "그랜터 입출금·카드·세무 원장",
  "tx.finance_tax_invoices": "홈택스·그랜터 전자세금계산서 원장",
  "tx.payment_allocations": "입출금 단일소진 배분 내역",
  "tx.direct_vehicle_daily_costs": "직영차량 5대 일일원가 원장",
  "std.vehicles": "[원장 1] 차량·설비 원장",
  "std.plates": "[원장 2] 영업용 번호판 원장",
  "std.partners": "[원장 3] 사업자 원장",
  "std.dispatch_agreements": "[원장 4] 운송약정 원장",
  "std.drivers": "[원장 5] 운전기사 원장",
  "std.v_order_master_autofill": "5대 기준원장 자동호출 미리보기 뷰",
  "std.rate_policies": "고객사·노선별 기준단가 마스터",
  "std.corps": "3사 법인 식별 마스터 (도우·청로·(주)청송)",
  "std.members": "임직원 권한 등급(CL1~CL5) 마스터",
  "std.documents": "전사 기준·정책 문서함",
  "std.change_requests": "기준원장·마스터 변경 결재함",
  "std.chat_channels": "카톡 공식 단톡방 채널 매핑표",
  "std.permission_policies": "도메인별 세부 권한 정책 마스터",
  "std.sso_user_permissions": "법인 Google SSO 사용자 권한 마스터",
  "std.sso_dataset_grants": "법인 Google SSO 한정 데이터셋 매핑표",
  "std.audit_history": "전사 기준 변경·퇴역 통합 보존고",
  "std.automation_schedules": "전사 자율 스케줄 관제 마스터",
  "ops.daily_inbound_mcp_reports": "일일 원천 수집·관제 통합 보고서",
  "ops.opinet_fuel_prices": "오피넷 지역별 경유 단가",
  "ops.pipeline_runs": "자동 수집 파이프라인 실행 이력",
  "legal.statutes": "감시 법령·행정규칙 마스터",
  "legal.articles": "법령 조문 원문",
  "legal.change_logs": "법령 제·개정 감지 이력",
  "pii_vault.driver_ssn": "운전기사 주민등록번호 격리 금고"
};

const DEFAULT_ORDER_HINTS = {
  "inbound.cargopay_orders": { col: "pickup_date", asc: false },
  "inbound.infonet_dispatches": { col: "loading_date", asc: false },
  "inbound.infonet_route_rates": { col: "calculated_date", asc: false },
  "inbound.market_route_daily_index": { col: "route_date", asc: false },
  "inbound.v_route_rate_compare": { col: "latest_calc_date", asc: false },
  "inbound.kakao_room_events": { col: "sent_at", asc: false },
  "inbound.ftp_shipments": { col: "request_date", asc: false },
  "tx.orders": { col: "loading_date", asc: false },
  "tx.finance_granter_ledger": { col: "tx_date", asc: false },
  "ops.daily_inbound_mcp_reports": { col: "report_date", asc: false },
  "ops.opinet_fuel_prices": { col: "price_date", asc: false }
};

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

const collator = new Intl.Collator("ko", { numeric: true, sensitivity: "base" });

const state = {
  session: null,
  context: null,
  objects: [],
  schemaFilter: "ALL",
  navSearch: "",
  activeObject: null,
  columns: [],
  columnTypes: {},
  rows: [],
  totalRows: 0,
  page: 0,
  pageSize: 100,
  filterCol: "",
  filterText: "",
  serverOrderCol: "",
  serverOrderAsc: false
};

const els = {
  srStatus: document.getElementById("sr-status"),
  authView: document.getElementById("auth-view"),
  authAlert: document.getElementById("auth-alert"),
  btnGoogleLogin: document.getElementById("btn-google-login"),
  appView: document.getElementById("app-view"),
  btnToggleNav: document.getElementById("btn-toggle-nav"),
  sidebarNav: document.getElementById("sidebar-nav"),
  topbarTimestamp: document.getElementById("topbar-timestamp"),
  userNameBadge: document.getElementById("user-name-badge"),
  userEmailBadge: document.getElementById("user-email-badge"),
  userModeBadge: document.getElementById("user-mode-badge"),
  btnLogout: document.getElementById("btn-logout"),
  navFilterInput: document.getElementById("nav-filter-input"),
  schemaTabs: document.getElementById("schema-tabs"),
  datasetList: document.getElementById("dataset-list"),
  activeSchemaBadge: document.getElementById("active-schema-badge"),
  activeTableTitle: document.getElementById("active-table-title"),
  activeTableDesc: document.getElementById("active-table-desc"),
  metricTotalRows: document.getElementById("metric-total-rows"),
  metricPageRange: document.getElementById("metric-page-range"),
  metricPermLabel: document.getElementById("metric-perm-label"),
  filterForm: document.getElementById("filter-form"),
  filterColumn: document.getElementById("filter-column"),
  filterQuery: document.getElementById("filter-query"),
  sortColumn: document.getElementById("sort-column"),
  btnResetQuery: document.getElementById("btn-reset-query"),
  pageSizeSelect: document.getElementById("page-size-select"),
  btnExportCsv: document.getElementById("btn-export-csv"),
  queryError: document.getElementById("query-error"),
  dataTable: document.getElementById("data-table"),
  tableCaption: document.getElementById("table-caption"),
  tableHead: document.getElementById("table-head"),
  tableBody: document.getElementById("table-body"),
  paginationInfo: document.getElementById("pagination-info"),
  btnPrevPage: document.getElementById("btn-prev-page"),
  btnNextPage: document.getElementById("btn-next-page"),
  detailDialog: document.getElementById("row-detail-dialog"),
  detailDialogSub: document.getElementById("detail-dialog-sub"),
  detailDialogTitle: document.getElementById("detail-dialog-title"),
  detailDialogBody: document.getElementById("detail-dialog-body")
};

function setupDialogLightDismissFallback(dialog) {
  if (!("closedBy" in HTMLDialogElement.prototype)) {
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  }
}

function showAuthError(msg) {
  els.authAlert.textContent = msg;
  els.authAlert.hidden = !msg;
}

function showQueryError(msg) {
  els.queryError.textContent = msg;
  els.queryError.hidden = !msg;
}

function updateClock() {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat("ko-KR", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false
  }).format(now);
  els.topbarTimestamp.textContent = `서울 기준 ${formatted} · 실시간 RLS 보호 적용 중`;
}

function getObjectLabel(obj) {
  const key = `${obj.schema}.${obj.name}`;
  return obj.dataset_label || TABLE_KO_LABELS[key] || obj.name;
}

async function startGoogleLogin() {
  showAuthError("");
  els.btnGoogleLogin.disabled = true;
  try {
    const cleanPath = window.location.pathname.replace(/index\.html$/i, "");
    const normalizedPath = cleanPath.endsWith("/") ? cleanPath : `${cleanPath}/`;
    const redirectTo = `${window.location.origin}${normalizedPath}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
        queryParams: {
          hd: ALLOWED_DOMAIN,
          prompt: "select_account"
        }
      }
    });
    if (error) throw error;
  } catch (err) {
    els.btnGoogleLogin.disabled = false;
    const raw = String(err?.message || err || "");
    if (raw.toLowerCase().includes("provider is not enabled")) {
      showAuthError(
        "현재 Supabase 콘솔에서 Google 로그인(Provider) 활성화 저장 대기 중입니다. 관리자가 Google Provider를 저장한 직후 다시 클릭해 주세요."
      );
    } else {
      showAuthError(`Google SSO 로그인 시작 중 오류가 발생했습니다: ${raw}`);
    }
  }
}

async function handleSession(session) {
  state.session = session;
  if (!session?.user) {
    els.appView.hidden = true;
    els.authView.hidden = false;
    els.btnGoogleLogin.disabled = false;
    return;
  }

  const email = (session.user.email || "").toLowerCase().trim();
  const domain = email.split("@")[1] || "";
  if (domain !== ALLOWED_DOMAIN) {
    await supabase.auth.signOut();
    showAuthError(
      `법인 Google Workspace(@${ALLOWED_DOMAIN}) 계정만 접속할 수 있습니다. (시도된 계정: ${email || "알 수 없음"})`
    );
    return;
  }

  els.authView.hidden = true;
  els.appView.hidden = false;
  updateClock();

  const { data: ctx, error } = await supabase.rpc("get_my_portal_context");
  if (error) {
    showQueryError(`권한 컨텍스트 조회 오류: ${error.message}`);
    return;
  }

  state.context = ctx;
  els.userNameBadge.textContent = ctx?.full_name ? `${ctx.full_name} 님` : email.split("@")[0];
  els.userEmailBadge.textContent = email;

  if (!ctx?.authorized) {
    els.userModeBadge.textContent = "열람 권한 미부여";
    els.userModeBadge.classList.add("is-scoped");
    state.objects = [];
    renderSidebar();
    showQueryError(
      "법인 Google SSO 인증은 완료되었으나 현재 계정에 배정된 테이블 조회 권한이 없습니다. 경영지원팀 또는 관리자에게 권한 배정을 요청해 주세요."
    );
    return;
  }

  const isFull = ctx.access_mode === "FULL_ALL";
  els.userModeBadge.textContent = isFull ? "전체 데이터 접근" : "지정 4대 데이터 조회 전용";
  els.userModeBadge.classList.toggle("is-scoped", !isFull);
  els.metricPermLabel.textContent = ctx.allow_write ? "전체 조회 · 관리" : "조회 전용 (읽기)";

  state.objects = Array.isArray(ctx.objects) ? ctx.objects : [];
  state.schemaFilter = "ALL";
  renderSchemaTabs();
  renderSidebar();

  if (state.objects.length > 0) {
    await selectObject(state.objects[0]);
  }
}

function renderSchemaTabs() {
  els.schemaTabs.replaceChildren();
  const schemas = [...new Set(state.objects.map((o) => o.schema))];
  if (schemas.length <= 1) {
    els.schemaTabs.hidden = true;
    return;
  }
  els.schemaTabs.hidden = false;
  const allSchemas = ["ALL", ...schemas];
  for (const sc of allSchemas) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.role = "tab";
    btn.className = "schema-tab";
    btn.textContent = sc === "ALL" ? `전체 (${state.objects.length})` : sc;
    btn.setAttribute("aria-selected", String(state.schemaFilter === sc));
    btn.addEventListener("click", () => {
      state.schemaFilter = sc;
      renderSchemaTabs();
      renderSidebar();
    });
    els.schemaTabs.appendChild(btn);
  }
}

function renderSidebar() {
  els.datasetList.replaceChildren();
  const q = state.navSearch.trim().toLowerCase();
  const filtered = state.objects.filter((o) => {
    if (state.schemaFilter !== "ALL" && o.schema !== state.schemaFilter) return false;
    if (!q) return true;
    const label = getObjectLabel(o).toLowerCase();
    return label.includes(q) || `${o.schema}.${o.name}`.toLowerCase().includes(q);
  });

  for (const obj of filtered) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dataset-btn";
    const isActive =
      state.activeObject &&
      state.activeObject.schema === obj.schema &&
      state.activeObject.name === obj.name;
    if (isActive) btn.classList.add("is-active");

    const title = document.createElement("div");
    title.className = "dataset-btn-title";
    title.textContent = getObjectLabel(obj);

    const sub = document.createElement("div");
    sub.className = "dataset-btn-sub";
    sub.textContent = `${obj.schema}.${obj.name}${obj.kind === "VIEW" ? " (VIEW)" : ""}`;

    btn.append(title, sub);
    btn.addEventListener("click", () => {
      els.sidebarNav.classList.remove("is-open");
      els.btnToggleNav.setAttribute("aria-expanded", "false");
      selectObject(obj);
    });
    els.datasetList.appendChild(btn);
  }
}

async function selectObject(obj) {
  state.activeObject = obj;
  state.page = 0;
  state.filterCol = "";
  state.filterText = "";
  state.columns = [];
  state.columnTypes = {};

  const fullKey = `${obj.schema}.${obj.name}`;
  const hint = DEFAULT_ORDER_HINTS[fullKey];
  state.serverOrderCol = hint ? hint.col : "";
  state.serverOrderAsc = hint ? hint.asc : false;

  els.filterQuery.value = "";
  els.activeSchemaBadge.textContent = `${obj.schema} · ${obj.kind}`;
  els.activeTableTitle.textContent = getObjectLabel(obj);
  els.activeTableDesc.textContent = `${fullKey}${obj.comment && obj.comment !== getObjectLabel(obj) ? " — " + obj.comment : ""}`;
  els.tableCaption.textContent = `${getObjectLabel(obj)} (${fullKey}) 데이터 표`;

  renderSidebar();
  await fetchTableData(true);
}

function inferColumnTypes(rows) {
  const cols = new Set();
  for (const r of rows.slice(0, 25)) {
    Object.keys(r || {}).forEach((k) => cols.add(k));
  }
  const colList = [...cols];
  const types = {};
  for (const col of colList) {
    let sample = null;
    for (const r of rows) {
      if (r[col] !== null && r[col] !== undefined) {
        sample = r[col];
        break;
      }
    }
    if (typeof sample === "number") types[col] = "number";
    else if (typeof sample === "boolean") types[col] = "boolean";
    else if (typeof sample === "object") types[col] = "json";
    else types[col] = "text";
  }
  return { colList, types };
}

function populateColumnSelectors() {
  const prevFilter = state.filterCol;
  const prevOrder = state.serverOrderCol;

  els.filterColumn.replaceChildren();
  const allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.textContent = "주요 텍스트 열 통합 검색";
  els.filterColumn.appendChild(allOpt);

  els.sortColumn.replaceChildren();
  const defSort = document.createElement("option");
  defSort.value = "";
  defSort.textContent = "기본 정렬";
  els.sortColumn.appendChild(defSort);

  for (const col of state.columns) {
    if (state.columnTypes[col] === "text") {
      const opt = document.createElement("option");
      opt.value = col;
      opt.textContent = `${col} 포함 검색`;
      els.filterColumn.appendChild(opt);
    }
    if (state.columnTypes[col] !== "json") {
      const optDesc = document.createElement("option");
      optDesc.value = `${col}:desc`;
      optDesc.textContent = `${col} 최신·내림차순`;
      const optAsc = document.createElement("option");
      optAsc.value = `${col}:asc`;
      optAsc.textContent = `${col} 오름차순`;
      els.sortColumn.append(optDesc, optAsc);
    }
  }

  if (prevFilter && state.columns.includes(prevFilter)) {
    els.filterColumn.value = prevFilter;
  }
  if (prevOrder && state.columns.includes(prevOrder)) {
    els.sortColumn.value = `${prevOrder}:${state.serverOrderAsc ? "asc" : "desc"}`;
  }
}

async function fetchTableData(resetSchemaCols = false) {
  if (!state.activeObject) return;
  showQueryError("");

  const { schema, name } = state.activeObject;
  const from = state.page * state.pageSize;
  const to = from + state.pageSize - 1;

  els.metricTotalRows.textContent = "조회 중...";

  let query = supabase
    .schema(schema)
    .from(name)
    .select("*", { count: "exact" })
    .range(from, to);

  const qText = state.filterText.trim();
  if (qText) {
    const safeTerm = qText.replace(/[%_,()]/g, "").trim();
    if (safeTerm) {
      if (state.filterCol) {
        query = query.ilike(state.filterCol, `%${safeTerm}%`);
      } else {
        const textCols = state.columns
          .filter((c) => state.columnTypes[c] === "text")
          .slice(0, 8);
        if (textCols.length > 0) {
          const orExpr = textCols.map((c) => `${c}.ilike.%${safeTerm}%`).join(",");
          query = query.or(orExpr);
        }
      }
    }
  }

  if (state.serverOrderCol && (!resetSchemaCols || DEFAULT_ORDER_HINTS[`${schema}.${name}`])) {
    query = query.order(state.serverOrderCol, {
      ascending: state.serverOrderAsc,
      nullsFirst: false
    });
  }

  let { data, count, error } = await query;

  // Fallback without default order hint if column didn't exist
  if (error && state.serverOrderCol && resetSchemaCols) {
    state.serverOrderCol = "";
    ({ data, count, error } = await supabase
      .schema(schema)
      .from(name)
      .select("*", { count: "exact" })
      .range(from, to));
  }

  if (error) {
    showQueryError(`데이터 조회 오류 (${schema}.${name}): ${error.message}`);
    state.rows = [];
    state.totalRows = 0;
    renderTable();
    return;
  }

  state.rows = Array.isArray(data) ? data : [];
  state.totalRows = typeof count === "number" ? count : state.rows.length;

  if (resetSchemaCols || state.columns.length === 0) {
    const { colList, types } = inferColumnTypes(state.rows);
    state.columns = colList;
    state.columnTypes = types;
    populateColumnSelectors();
  }

  renderTable();
  updateMetricsAndPagination();
}

function formatCellValue(val, type, colName) {
  if (val === null || val === undefined) return { text: "-", raw: "", isNull: true };
  if (type === "boolean") return { text: val ? "예 (true)" : "아니오 (false)", raw: val ? "1" : "0", isNull: false };
  if (type === "json") {
    const s = JSON.stringify(val);
    return { text: s, raw: s, isNull: false };
  }
  if (type === "number") {
    // Keep IDs/years plain if appropriate, format amounts/counts with commas
    const isYear = colName.includes("year");
    const text = isYear ? String(val) : Number(val).toLocaleString("ko-KR");
    return { text, raw: String(val), isNull: false };
  }
  return { text: String(val), raw: String(val), isNull: false };
}

function renderTable() {
  els.tableHead.replaceChildren();
  els.tableBody.replaceChildren();

  if (state.columns.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.className = "empty-cell";
    td.textContent = state.totalRows === 0 ? "조회 조건에 해당하는 데이터가 없습니다." : "표시할 열 정보가 없습니다.";
    tr.appendChild(td);
    els.tableBody.appendChild(tr);
    return;
  }

  const headRow = document.createElement("tr");
  state.columns.forEach((col) => {
    const th = document.createElement("th");
    th.scope = "col";
    th.dataset.type = state.columnTypes[col] === "number" ? "number" : "text";

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sort-btn";
    btn.setAttribute("aria-description", "Sortable");

    const labelSpan = document.createElement("span");
    labelSpan.textContent = col;

    const iconSpan = document.createElement("span");
    iconSpan.className = "sort-indicator";
    iconSpan.setAttribute("aria-hidden", "true");

    btn.append(labelSpan, iconSpan);
    btn.addEventListener("click", () => sortClientTableBy(btn));

    th.appendChild(btn);
    headRow.appendChild(th);
  });
  els.tableHead.appendChild(headRow);

  if (state.rows.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = state.columns.length;
    td.className = "empty-cell";
    td.textContent = "조회된 행이 없습니다.";
    tr.appendChild(td);
    els.tableBody.appendChild(tr);
    return;
  }

  state.rows.forEach((rowObj, idx) => {
    const tr = document.createElement("tr");
    tr.tabIndex = 0;
    tr.addEventListener("click", () => openRowDetail(rowObj, idx + 1 + state.page * state.pageSize));
    tr.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openRowDetail(rowObj, idx + 1 + state.page * state.pageSize);
      }
    });

    state.columns.forEach((col) => {
      const td = document.createElement("td");
      const colType = state.columnTypes[col];
      const formatted = formatCellValue(rowObj[col], colType, col);
      td.textContent = formatted.text;
      td.dataset.value = formatted.raw;
      if (colType === "number") td.classList.add("is-num");
      if (formatted.isNull) td.classList.add("is-null");
      if (formatted.text.length > 26) td.title = formatted.text;
      tr.appendChild(td);
    });

    els.tableBody.appendChild(tr);
  });
}

function sortClientTableBy(button) {
  const th = button.closest("th");
  if (!th) return;
  const direction = th.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
  for (const cell of els.tableHead.rows[0].cells) {
    cell.removeAttribute("aria-sort");
  }
  th.setAttribute("aria-sort", direction);

  const colIdx = th.cellIndex;
  const isNum = th.dataset.type === "number";
  const factor = direction === "ascending" ? 1 : -1;

  const rows = [...els.tableBody.rows];
  const decorated = rows.map((r) => {
    const raw = r.cells[colIdx]?.dataset.value ?? "";
    return {
      row: r,
      empty: raw === "",
      num: isNum ? Number(raw) : 0,
      str: raw
    };
  });

  decorated.sort((a, b) => {
    if (a.empty && b.empty) return 0;
    if (a.empty) return 1;
    if (b.empty) return -1;
    if (isNum) return factor * (a.num - b.num);
    return factor * collator.compare(a.str, b.str);
  });

  const canMoveBefore = typeof els.tableBody.moveBefore === "function";
  for (const item of decorated) {
    if (canMoveBefore) {
      els.tableBody.moveBefore(item.row, null);
    } else {
      els.tableBody.appendChild(item.row);
    }
  }

  button.focus();
  els.srStatus.textContent = `${button.textContent.trim()} 기준 ${direction === "ascending" ? "오름차순" : "내림차순"} 정렬 완료 (${rows.length}건)`;
}

function updateMetricsAndPagination() {
  const total = state.totalRows;
  const start = total === 0 ? 0 : state.page * state.pageSize + 1;
  const end = Math.min(total, state.page * state.pageSize + state.rows.length);

  els.metricTotalRows.textContent = `${total.toLocaleString("ko-KR")}건`;
  els.metricPageRange.textContent = total === 0 ? "0건" : `${start.toLocaleString("ko-KR")}~${end.toLocaleString("ko-KR")}`;
  els.paginationInfo.textContent =
    total === 0
      ? "0건"
      : `전체 ${total.toLocaleString("ko-KR")}건 중 ${start.toLocaleString("ko-KR")} ~ ${end.toLocaleString("ko-KR")}번째 행 (행을 클릭하면 전체 칼럼 상세 보기)`;

  els.btnPrevPage.disabled = state.page <= 0;
  els.btnNextPage.disabled = end >= total;
}

function openRowDetail(rowObj, rowNum) {
  if (!state.activeObject) return;
  els.detailDialogSub.textContent = `${state.activeObject.schema}.${state.activeObject.name} · #${rowNum.toLocaleString("ko-KR")}`;
  els.detailDialogTitle.textContent = `${getObjectLabel(state.activeObject)} 상세 보기`;

  const grid = document.createElement("div");
  grid.className = "kv-grid";

  for (const col of state.columns) {
    const k = document.createElement("div");
    k.className = "kv-key";
    k.textContent = col;

    const v = document.createElement("div");
    v.className = "kv-val";
    const val = rowObj[col];
    if (val === null || val === undefined) {
      v.textContent = "-";
    } else if (typeof val === "object") {
      v.textContent = JSON.stringify(val, null, 2);
    } else {
      v.textContent = String(val);
    }
    grid.append(k, v);
  }

  els.detailDialogBody.replaceChildren(grid);
  els.detailDialog.showModal();
}

function exportCurrentRowsCsv() {
  if (!state.activeObject || state.rows.length === 0) return;
  const cols = state.columns;
  const escapeCsv = (val) => {
    if (val === null || val === undefined) return "";
    let s = typeof val === "object" ? JSON.stringify(val) : String(val);
    if (/^[=+\-@\t\r]/.test(s) && !/^[+-]?\d+(\.\d+)?$/.test(s)) {
      s = `'${s}`;
    }
    if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
  };

  const lines = [cols.map(escapeCsv).join(",")];
  for (const r of state.rows) {
    lines.push(cols.map((c) => escapeCsv(r[c])).join(","));
  }

  // UTF-8 BOM so Microsoft Excel on Windows opens Korean characters cleanly
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `dowoo-core_${state.activeObject.schema}_${state.activeObject.name}_${stamp}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// Event bindings
setupDialogLightDismissFallback(els.detailDialog);

els.btnGoogleLogin.addEventListener("click", startGoogleLogin);

els.btnLogout.addEventListener("click", async () => {
  await supabase.auth.signOut();
  state.context = null;
  state.objects = [];
  state.activeObject = null;
  els.appView.hidden = true;
  els.authView.hidden = false;
});

els.btnToggleNav.addEventListener("click", () => {
  const open = els.sidebarNav.classList.toggle("is-open");
  els.btnToggleNav.setAttribute("aria-expanded", String(open));
});

els.navFilterInput.addEventListener("input", (e) => {
  state.navSearch = e.target.value || "";
  renderSidebar();
});

els.filterForm.addEventListener("submit", (e) => {
  e.preventDefault();
  state.filterCol = els.filterColumn.value;
  state.filterText = els.filterQuery.value;
  const sortVal = els.sortColumn.value;
  if (sortVal) {
    const [col, dir] = sortVal.split(":");
    state.serverOrderCol = col;
    state.serverOrderAsc = dir === "asc";
  } else {
    state.serverOrderCol = "";
  }
  state.page = 0;
  fetchTableData(false);
});

els.btnResetQuery.addEventListener("click", () => {
  els.filterColumn.value = "";
  els.filterQuery.value = "";
  state.filterCol = "";
  state.filterText = "";
  state.page = 0;
  fetchTableData(false);
});

els.pageSizeSelect.addEventListener("change", () => {
  state.pageSize = Number(els.pageSizeSelect.value) || 100;
  state.page = 0;
  fetchTableData(false);
});

els.btnPrevPage.addEventListener("click", () => {
  if (state.page > 0) {
    state.page -= 1;
    fetchTableData(false);
  }
});

els.btnNextPage.addEventListener("click", () => {
  state.page += 1;
  fetchTableData(false);
});

els.btnExportCsv.addEventListener("click", exportCurrentRowsCsv);

// Check URL hash/query for OAuth error feedback from Supabase Auth callback
const urlParams = new URLSearchParams(window.location.search);
const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
const oauthErrorCode = urlParams.get("error_code") || hashParams.get("error_code");
const oauthErrorDesc = urlParams.get("error_description") || hashParams.get("error_description");
if (oauthErrorCode === "bad_oauth_state") {
  showAuthError(
    "이전 Google 로그인 인증 대기 시간이 만료되었거나 오래된 로그인 탭에서 진행되었습니다. 아래 [법인 Google 계정(@dowoo-logis.com)으로 로그인] 버튼을 다시 눌러 바로 로그인해 주세요."
  );
  window.history.replaceState({}, document.title, window.location.pathname);
} else if (oauthErrorDesc) {
  showAuthError(`로그인 안내: ${decodeURIComponent(oauthErrorDesc.replace(/\+/g, " "))}`);
  window.history.replaceState({}, document.title, window.location.pathname);
}

// Initialize auth state
const { data: initData } = await supabase.auth.getSession();
await handleSession(initData?.session || null);

supabase.auth.onAuthStateChange((_event, session) => {
  if (session?.access_token !== state.session?.access_token) {
    handleSession(session);
  }
});
