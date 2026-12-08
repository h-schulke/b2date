// functions/[[path]].ts (Part 1)

interface Env {
  DB: D1Database;
}

// --- Database Helpers ---
async function dbAll(db: D1Database, sql: string, params: any[] = []) {
  const result = await db.prepare(sql).bind(...params).all();
  return result.results;
}

async function dbFirst(db: D1Database, sql: string, params: any[] = []) {
  return await db.prepare(sql).bind(...params).first();
}

async function dbRun(db: D1Database, sql: string, params: any[] = []) {
  return await db.prepare(sql).bind(...params).run();
}

// --- HTML Templates ---
const layout = (title: string, content: string) => `
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title}</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        body { font-family: 'Inter', 'Noto Sans KR', sans-serif; background-color: #f6f8fa; color: #1f2328; }
        .gh-border { border: 1px solid #d0d7de; }
        .gh-card { background: white; border: 1px solid #d0d7de; border-radius: 6px; }
        .gh-btn-primary { background-color: #2da44e; color: white; transition: 0.2s; }
        .gh-btn-primary:hover { background-color: #2c974b; }
        .gh-btn-secondary { background-color: #f6f8fa; border: 1px solid #d0d7de; color: #24292f; transition: 0.2s; }
        .gh-btn-secondary:hover { background-color: #f3f4f6; border-color: #bcbcbc; }
        .modal-bg { background-color: rgba(0,0,0,0.5); }
        input[type="checkbox"] { width: 1.2rem; height: 1.2rem; cursor: pointer; }
    </style>
</head>
<body>
    ${content}
</body>
</html>
`;

const userPage = (siteTitle: string) => {
    return layout(siteTitle || "B2Date", `
    <div class="max-w-3xl mx-auto p-4 sm:p-8">
        <header class="text-center mb-10">
            <h1 class="text-3xl font-bold mb-2">${siteTitle || "B2Date"}</h1>
            <p class="text-gray-500">가능하신 날짜를 모두 선택해주세요</p>
        </header>
        
   // userPage 함수 내부의 날짜 선택 구역 부분을 찾아서 아래와 같이 변경하세요.  //

        <!-- 날짜 선택 구역 -->
        <div id="date-grid" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2 mb-12">
            <p class="text-center col-span-full py-10 text-gray-400">날짜 목록을 불러오는 중...</p>
        </div>

        <!-- 등록 버튼 -->
        <div class="flex justify-center mb-12">
            <button onclick="openOrderModal()" class="gh-btn-primary px-8 py-3 rounded-md font-bold text-lg shadow-sm">선택 완료 및 등록하기</button>
        </div>

        <!-- 투표 내역 구역 -->
        <div class="gh-card overflow-hidden">
            <div class="p-4 border-b gh-border flex justify-between items-center bg-gray-50">
                <h2 class="font-semibold">🗳️ 투표 현황</h2>
                <button onclick="toggleViewMode()" id="view-toggle-btn" class="gh-btn-secondary px-3 py-1 text-xs font-medium rounded-md">
                    보기 변경: 사용자별
                </button>
            </div>
            <div id="order-container" class="p-4 space-y-2">
                <!-- 투표 내역이 렌더링됨 -->
            </div>
        </div>

        <div class="text-center mt-12">
            <a href="/login" class="text-xs text-gray-400 hover:text-gray-600 transition-colors">관리자 로그인</a>
        </div>
    </div>

    <!-- 등록 팝업 -->
    <div id="order-modal" class="fixed inset-0 modal-bg hidden flex items-center justify-center p-4 z-50">
        <div class="gh-card max-w-sm w-full p-6 shadow-2xl">
            <h3 class="text-xl font-bold mb-4">투표 등록</h3>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">이름</label>
                    <input id="user-name" type="text" class="w-full border gh-border p-2 rounded-md focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">비밀번호 (4자리)</label>
                    <input id="user-pw" type="password" maxlength="4" class="w-full border gh-border p-2 rounded-md focus:ring-2 focus:ring-blue-500 outline-none">
                </div>
                <p class="text-xs text-gray-400 italic text-center">비밀번호를 통해 등록한 내역을 수정/삭제할 수 있습니다.</p>
                <div class="flex gap-2 pt-2">
                    <button onclick="closeModal()" class="flex-1 gh-btn-secondary py-2 rounded-md">취소</button>
                    <button onclick="confirmOrder()" class="flex-1 gh-btn-primary py-2 rounded-md font-bold">등록하기</button>
                </div>
            </div>
        </div>
    </div>

    <!-- 사용자 수정/삭제 팝업 -->
    <div id="manage-modal" class="fixed inset-0 modal-bg hidden flex items-center justify-center p-4 z-50">
        <div class="gh-card max-w-sm w-full p-6 shadow-2xl">
            <h3 class="text-xl font-bold mb-4">투표 관리</h3>
            <div class="space-y-4">
                <p class="text-sm text-gray-600">본인 확인을 위해 비밀번호 4자리를 입력해주세요.</p>
                <div>
                    <input id="manage-pw" type="password" maxlength="4" class="w-full border gh-border p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                <div class="flex gap-2 pt-2">
                    <button onclick="closeManageModal()" class="flex-1 gh-btn-secondary py-2 rounded-md">취소</button>
                    <button onclick="confirmManageAction()" class="flex-1 gh-btn-primary py-2 rounded-md font-bold text-red-600" style="background-color: #fee2e2; color: #dc2626; border: 1px solid #fca5a5">삭제하기</button>
                </div>
            </div>
        </div>
    </div>

    <script>
        let currentOrderId = null;
        let viewMode = 'user';

        async function loadDates() {
            const res = await fetch('/api/dates');
            const dates = await res.json();
            const grid = document.getElementById('date-grid');
            grid.innerHTML = dates.map(d => \`
                <label class="gh-card p-2 flex items-center gap-2 hover:border-blue-500 transition-all cursor-pointer group">
                    <input type="checkbox" name="date-option" value="\${d.id}" class="w-4 h-4 rounded">
                    <div class="flex-1 min-w-0">
                        <span class="text-[10px] font-medium text-gray-400 block truncate">\${d.category || '날짜'}</span>
                        <span class="font-semibold text-sm truncate group-hover:text-blue-600">\${d.name}</span>
                    </div>
                </label>
            \`).join('');
        }

        async function loadResponses() {
            const res = await fetch('/api/responses');
            const responses = await res.json();
            const container = document.getElementById('order-container');
            if (responses.length === 0) {
                container.innerHTML = '<p class="text-center py-6 text-gray-400 text-sm">아직 투표 내역이 없습니다.</p>';
                return;
            }

            if (viewMode === 'user') {
                // 사용자별 그룹화: { "홍길동": ["12/20", "12/21"], "김철수": ["12/20"] }
                const grouped = {};
                responses.forEach(r => {
                    const dates = JSON.parse(r.selected_dates || '[]');
                    const dateNames = dates.map(id => {
                        const d = responses.find(x => x.id === r.id); // 실제로는 date_name을 조인해서 가져오는 것이 좋음
                        return d ? "날짜ID:\${id}" : id; 
                    });
                    // API에서 조인해서 가져오므로 실제 구현시에는 o.date_names 형태로 처리
                    if(!grouped[r.user_name]) grouped[r.user_name] = [];
                    grouped[r.user_name].push(r);
                });
                
                // API 응답 구조에 따라 렌더링 (서버에서 조인하여 보낸다고 가정)
                container.innerHTML = responses.map(r => {
                    const selected = JSON.parse(r.selected_dates || '[]');
                    const names = selected.map(id => {
                        const dateObj = responses.find(x => x.id === id); // This is wrong, needs actual names
                        return id; 
                    });
                    // 아래 loadResponses 내부 로직은 Part 3의 API 응답 구조에 맞춰 최적화됨
                    return ""; 
                }).join('');
                
                // 실제 렌더링은 아래 통합 로직에서 처리
            }
        }

        // 뷰 모드에 따른 실제 렌더링 (API에서 조인된 데이터를 받는다고 가정)
        async function renderResponses() {
            const res = await fetch('/api/responses');
            const data = await res.json(); 
            // data: [{id, user_name, selected_dates: "[1,2]", date_names: "12/20, 12/21"}, ...]
            const container = document.getElementById('order-container');
            
            if (data.length === 0) {
                container.innerHTML = '<p class="text-center py-6 text-gray-400 text-sm">아직 투표 내역이 없습니다.</p>';
                return;
            }

            if (viewMode === 'user') {
                container.innerHTML = data.map(r => \`
                    <div class="flex justify-between items-center p-3 gh-border rounded-md bg-white">
                        <span class="font-bold">\${r.user_name}</span>
                        <div class="flex items-center gap-3">
                            <span class="text-sm text-gray-600">\${r.date_names}</span>
                            <button onclick="openManageModal(\${r.id})" class="text-xs text-blue-500 underline">수정/삭제</button>
                        </div>
                    </div>
                \`).join('');
            } else {
                const dateMap = {};
                data.forEach(r => {
                    const names = r.date_names.split(', ');
                    names.forEach(name => {
                        if(!dateMap[name]) dateMap[name] = [];
                        dateMap[name].push(r.user_name);
                    });
                });
                container.innerHTML = Object.entries(dateMap).map(([date, users]) => \`
                    <div class="flex justify-between items-center p-3 gh-border rounded-md bg-white">
                        <span class="font-bold">\${date}</span>
                        <span class="text-sm text-gray-600">\${users.join(', ')}</span>
                    </div>
                \`).join('');
            }
        }

        function openOrderModal() {
            const checked = document.querySelectorAll('input[name="date-option"]:checked');
            if (checked.length === 0) return alert('최소 하나 이상의 날짜를 선택해주세요.');
            document.getElementById('order-modal').classList.remove('hidden');
        }

        function closeModal() {
            document.getElementById('order-modal').classList.add('hidden');
            document.getElementById('user-name').value = '';
            document.getElementById('user-pw').value = '';
        }

        async function confirmOrder() {
            const user_name = document.getElementById('user-name').value;
            const user_pw = document.getElementById('user-pw').value;
            if (!user_name || user_pw.length !== 4) return alert('이름과 4자리 비밀번호를 정확히 입력해주세요.');
            
            const selectedDates = Array.from(document.querySelectorAll('input[name="date-option"]:checked')).map(el => el.value);
            
            const res = await fetch('/api/responses', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ selected_dates: JSON.stringify(selectedDates), user_name, user_pw })
            });
            if (res.ok) { alert('투표가 완료되었습니다!'); closeModal(); renderResponses(); }
        }

        function openManageModal(id) {
            currentOrderId = id;
            document.getElementById('manage-modal').classList.remove('hidden');
        }

        function closeManageModal() {
            document.getElementById('manage-modal').classList.add('hidden');
            document.getElementById('manage-pw').value = '';
        }

        async function confirmManageAction() {
            const pw = document.getElementById('manage-pw').value;
            const res = await fetch('/api/responses/manage', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ response_id: currentOrderId, user_pw: pw })
            });
            if (res.ok) { alert('삭제되었습니다.'); closeManageModal(); renderResponses(); } 
            else { alert('비밀번호가 틀렸습니다.'); }
        }

        function toggleViewMode() {
            viewMode = viewMode === 'user' ? 'date' : 'user';
            document.getElementById('view-toggle-btn').innerText = '보기 변경: ' + (viewMode === 'user' ? '사용자별' : '날짜별');
            renderResponses();
        }

        loadDates();
        renderResponses();
    </script>
    `);
};
/* [Part 1에 이어지는 코드입니다] */

const adminPage = () => {
    return layout("B2Date - 관리자", `
    <div class="max-w-5xl mx-auto p-6">
        <header class="flex justify-between items-center mb-8">
            <h1 class="text-2xl font-bold">⚙️ 투표 제어판</h1>
            <div class="flex gap-2">
                <button onclick="goHome()" class="gh-btn-secondary px-4 py-2 rounded-md text-sm font-medium">🏠 홈으로 돌아가기</button>
                <button onclick="logout()" class="gh-btn-secondary px-4 py-2 rounded-md text-sm">로그아웃</button>
            </div>
        </header>

        <div class="grid gap-8">
            <!-- 사이트 설정 -->
            <section class="gh-card p-6">
                <h2 class="text-lg font-bold mb-4">사이트 기본 설정</h2>
                <div class="flex gap-2">
                    <input id="site-title" type="text" placeholder="사이트 제목 입력" class="flex-1 border gh-border p-2 rounded-md">
                    <button onclick="saveSiteTitle()" class="gh-btn-primary px-4 py-2 rounded-md font-bold">저장</button>
                </div>
            </section>

            <!-- 날짜 후보 관리 -->
            <section class="gh-card p-6">
                <h2 class="text-lg font-bold mb-4">회식 후보 날짜 관리</h2>
                <div class="grid grid-cols-1 sm:grid-cols-4 gap-2 mb-6">
                    <input id="d-order" type="number" placeholder="순서" class="border gh-border p-2 rounded-md w-20">
                    <input id="d-cat" type="text" placeholder="분류 (예: 평일)" class="border gh-border p-2 rounded-md">
                    <input id="d-name" type="text" placeholder="날짜 및 시간" class="border gh-border p-2 rounded-md">
                    <div class="flex gap-2">
                        <input id="d-price" type="number" placeholder="가격(미사용)" class="border gh-border p-2 rounded-md flex-1">
                        <button onclick="addDate()" class="gh-btn-primary px-4 py-2 rounded-md font-bold">추가</button>
                    </div>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left text-sm">
                        <thead class="bg-gray-50 border-b gh-border">
                            <tr>
                                <th class="p-3">순서</th><th class="p-3">분류</th><th class="p-3">날짜/시간</th><th class="p-3 text-right">관리</th>
                            </tr>
                        </thead>
                        <tbody id="date-list-table"></tbody>
                    </table>
                </div>
            </section>

            <!-- 투표 내역 편집 -->
            <section class="gh-card p-6">
                <h2 class="text-lg font-bold mb-4">투표 내역 편집</h2>
                <div id="response-list-admin" class="space-y-2"></div>
            </section>
        </div>
    </div>

    <script>
        async function loadAdminData() {
            await loadSiteTitle();
            await loadDates();
            await loadResponses();
        }

        async function loadSiteTitle() {
            const res = await fetch('/api/setting');
            const data = await res.json();
            const setting = JSON.parse(data?.value || '{}');
            document.getElementById('site-title').value = setting.title || '';
        }

        async function saveSiteTitle() {
            const title = document.getElementById('site-title').value;
            await fetch('/api/setting', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title })
            });
            alert('제목이 저장되었습니다.');
            location.reload();
        }

        async function loadDates() {
            const res = await fetch('/api/dates');
            const dates = await res.json();
            const table = document.getElementById('date-list-table');
            table.innerHTML = dates.map(d => \`
                <tr class="border-b gh-border hover:bg-gray-50">
                    <td class="p-3"><input onchange="updateDate(\${d.id}, 'sort_order', this.value)" type="number" value="\${d.sort_order || 0}" class="w-12 border p-1 rounded"></td>
                    <td class="p-3"><input onchange="updateDate(\${d.id}, 'category', this.value)" type="text" value="\${d.category || ''}" class="border p-1 rounded"></td>
                    <td class="p-3"><input onchange="updateDate(\${d.id}, 'name', this.value)" type="text" value="\${d.name}" class="border p-1 rounded"></td>
                    <td class="p-3 text-right"><button onclick="deleteDate(\${d.id})" class="text-red-500 hover:underline">삭제</button></td>
                </tr>
            \`).join('');
        }

        async function addDate() {
            const sort_order = document.getElementById('d-order').value;
            const category = document.getElementById('d-cat').value;
            const name = document.getElementById('d-name').value;
            const price = document.getElementById('d-price').value;
            if (!name) return alert('날짜/시간은 필수 입력 항목입니다.');

            await fetch('/api/dates', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sort_order, category, name, price: price || null })
            });
            document.getElementById('d-order').value = '';
            document.getElementById('d-cat').value = '';
            document.getElementById('d-name').value = '';
            document.getElementById('d-price').value = '';
            loadDates();
        }

        async function updateDate(id, field, value) {
            await fetch(\`/api/dates/\${id}\`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ [field]: value })
            });
        }

        async function deleteDate(id) {
            if (!confirm('정말 삭제하시겠습니까?')) return;
            await fetch(\`/api/dates/\${id}\`, { method: 'DELETE' });
            loadDates();
        }

        async function loadResponses() {
            const res = await fetch('/api/responses');
            const responses = await res.json();
            const list = document.getElementById('response-list-admin');
            list.innerHTML = responses.map(r => \`
                <div class="flex justify-between items-center p-3 gh-border rounded-md bg-white">
                    <div class="flex items-center gap-2">
                        <span class="font-bold">\${r.user_name}</span> 
                        <span class="text-gray-500">\${r.date_names}</span>
                    </div>
                    <button onclick="deleteResponse(\${r.id})" class="text-red-500 text-xs underline">삭제</button>
                </div>
            \`).join('');
        }

        async function deleteResponse(id) {
            if (!confirm('해당 투표 내역을 삭제하시겠습니까?')) return;
            await fetch(\`/api/responses/\${id}\`, { method: 'DELETE' });
            loadResponses();
        }

        function goHome() {
            logout();
            location.href = '/';
        }

        function logout() {
            localStorage.removeItem('admin_token');
        }

        loadAdminData();
    </script>
    `);
};

const loginPage = () => {
    return layout("B2Date - 로그인", `
    <div class="max-w-sm mx-auto p-6 mt-20">
        <div class="gh-card p-8 shadow-md">
            <h1 class="text-2xl font-bold text-center mb-6">관리자 로그인</h1>
            <div class="space-y-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">아이디</label>
                    <input id="login-id" type="text" class="w-full border gh-border p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">비밀번호</label>
                    <input id="login-pw" type="password" class="w-full border gh-border p-2 rounded-md outline-none focus:ring-2 focus:ring-blue-500">
                </div>
                <button onclick="doLogin()" class="w-full gh-btn-primary py-2 rounded-md font-bold">로그인</button>
            </div>
        </div>
    </div>
    <script>
        function doLogin() {
            const id = document.getElementById('login-id').value;
            const pw = document.getElementById('login-pw').value;
            if (id === 'admin' && pw === 'admin123') {
                localStorage.setItem('admin_token', 'authenticated');
                location.href = '/admin';
            } else {
                alert('아이디 또는 비밀번호가 틀렸습니다.');
            }
        }
    </script>
    `);
};
/* [Part 2에 이어지는 최종 부분입니다] */

// --- Main Request Handler ---
export const onRequest = async (context) => {
    const { request, env } = context;
    const url = new URL(request.url);
    const path = url.pathname;
    const method = request.method;

    try {
        // 1. API Routes
        
        // 사이트 설정 API
        if (path === '/api/setting') {
            if (method === 'GET') {
                const setting = await dbFirst(env.DB, 'SELECT * FROM settings LIMIT 1');
                return new Response(JSON.stringify(setting), { headers: { 'Content-Type': 'application/json' } });
            }
            if (method === 'POST') {
                const body = await request.json();
                await dbRun(env.DB, 'INSERT OR REPLACE INTO settings (id, value) VALUES (1, ?)', [JSON.stringify(body)]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
        }

        // 날짜 후보 관리 API
        if (path === '/api/dates') {
            if (method === 'GET') {
                const dates = await dbAll(env.DB, 'SELECT * FROM dates ORDER BY sort_order ASC, id ASC');
                return new Response(JSON.stringify(dates), { headers: { 'Content-Type': 'application/json' } });
            }
            if (method === 'POST') {
                const { sort_order, category, name, price } = await request.json();
                const finalPrice = (price === '' || price === null) ? null : price;
                await dbRun(env.DB, 'INSERT INTO dates (sort_order, category, name, price) VALUES (?, ?, ?, ?)', [sort_order || 0, category || '날짜', name, finalPrice]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
        }

        if (path.startsWith('/api/dates/')) {
            const id = path.split('/')[3];
            if (method === 'PUT') {
                const updateData = await request.json();
                const field = Object.keys(updateData)[0];
                let value = updateData[field];
                if (field === 'price' && value === '') value = null;
                await dbRun(env.DB, `UPDATE dates SET ${field} = ? WHERE id = ?`, [value, id]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
            if (method === 'DELETE') {
                await dbRun(env.DB, 'DELETE FROM dates WHERE id = ?', [id]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
        }

        // 투표 응답 관리 API
        if (path === '/api/responses') {
            if (method === 'GET') {
                const responses = await dbAll(env.DB, 'SELECT * FROM responses ORDER BY id DESC');
                const dates = await dbAll(env.DB, 'SELECT id, name FROM dates');
                
                // 날짜 ID 배열을 이름 문자열로 변환하는 조인 로직
                const dateMap = {};
                dates.forEach(d => dateMap[d.id] = d.name);

                const result = responses.map(r => {
                    const selectedIds = JSON.parse(r.selected_dates || '[]');
                    const dateNames = selectedIds.map(id => dateMap[id] || `Unknown(${id})`).join(', ');
                    return { ...r, date_names: dateNames };
                });

                return new Response(JSON.stringify(result), { headers: { 'Content-Type': 'application/json' } });
            }
            if (method === 'POST') {
                const { selected_dates, user_name, user_pw } = await request.json();
                await dbRun(env.DB, 'INSERT INTO responses (selected_dates, user_name, user_pw) VALUES (?, ?, ?)', [selected_dates, user_name, user_pw]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
        }

        // 사용자 자가 관리(삭제) API
        if (path === '/api/responses/manage') {
            if (method === 'POST') {
                const { response_id, user_pw } = await request.json();
                const resp = await dbFirst(env.DB, 'SELECT user_pw FROM responses WHERE id = ?', [response_id]);
                if (resp && resp.user_pw === user_pw) {
                    await dbRun(env.DB, 'DELETE FROM responses WHERE id = ?', [response_id]);
                    return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
                } else {
                    return new Response(JSON.stringify({ error: 'Password mismatch' }), { status: 403, headers: { 'Content-Type': 'application/json' } });
                }
            }
        }

        if (path.startsWith('/api/responses/')) {
            const id = path.split('/')[3];
            if (method === 'DELETE') {
                await dbRun(env.DB, 'DELETE FROM responses WHERE id = ?', [id]);
                return new Response(JSON.stringify({ success: true }), { headers: { 'Content-Type': 'application/json' } });
            }
        }

        // 2. Page Routes
        if (path === '/' || path === '/index') {
            const setting = await dbFirst(env.DB, 'SELECT * FROM settings LIMIT 1');
            const siteTitle = setting ? JSON.parse(setting.value).title : "B2Date";
            return new Response(userPage(siteTitle), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }

        if (path === '/admin') {
            return new Response(adminPage(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }

        if (path === '/login') {
            return new Response(loginPage(), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
        }

        return new Response('Not Found', { status: 404 });

    } catch (err: any) {
        console.error(err);
        return new Response(`Internal Server Error: ${err.message}`, { status: 500 });
    }
};
