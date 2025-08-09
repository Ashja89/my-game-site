// ====== HTML要素の取得 ======
const externalSearchInput = document.getElementById('externalSearchInput');
const externalSearchButton = document.getElementById('externalSearchButton');
const favoriteTitleInput = document.getElementById('favoriteTitleInput');
const favoriteUrlInput = document.getElementById('favoriteUrlInput');
const addFavoriteManualButton = document.getElementById('addFavoriteManualButton');
const favoritesListDiv = document.getElementById('favoritesList');

// ====== お気に入り情報の管理関数 ======

// ローカルストレージからお気に入り情報を読み込む
function loadFavorites() {
    const favoritesJson = localStorage.getItem('myGameFavoritesExternal');
    return favoritesJson ? JSON.parse(favoritesJson) : [];
}

// ローカルストレージにお気に入り情報を保存
function saveFavorites(favorites) {
    localStorage.setItem('myGameFavoritesExternal', JSON.stringify(favorites));
}

// faviconのURLを生成
function getFaviconUrl(siteUrl) {
    try {
        const domain = new URL(siteUrl).hostname;
        return `https://www.google.com/s2/favicons?domain=${domain}`;
    } catch {
        return '';
    }
}

// お気に入りアイテムを表示
function renderFavoriteItem(site) {
    const div = document.createElement('div');
    div.classList.add('site-item');

    const contentDiv = document.createElement('div');
    contentDiv.classList.add('site-item-content');

    // favicon画像
    const faviconImg = document.createElement('img');
    faviconImg.src = getFaviconUrl(site.url);
    faviconImg.alt = "favicon";
    faviconImg.classList.add('site-favicon');

    // タイトルリンク
    const link = document.createElement('a');
    link.href = site.url;
    link.textContent = site.title;
    link.target = "_blank";
    link.title = site.url;

    contentDiv.appendChild(faviconImg);
    contentDiv.appendChild(link);

    div.appendChild(contentDiv);

    // 削除ボタン
    const actionsDiv = document.createElement('div');
    actionsDiv.classList.add('site-actions');

    const removeButton = document.createElement('button');
    removeButton.innerHTML = '⭐ お気に入りから削除';
    removeButton.classList.add('remove-favorite-button');
    removeButton.onclick = () => {
        if (confirm(`「${site.title}」を本当に削除しますか？`)) {
            removeFavorite(site.url);
        }
    };

    actionsDiv.appendChild(removeButton);
    div.appendChild(actionsDiv);

    return div;
}

// お気に入りリスト全体を表示
function displayFavorites() {
    favoritesListDiv.innerHTML = '';
    const favorites = loadFavorites();
    if (favorites.length === 0) {
        favoritesListDiv.innerHTML = '<p>まだお気に入りのサイトはありません。</p>';
        return;
    }
    favorites.forEach(site => {
        favoritesListDiv.appendChild(renderFavoriteItem(site));
    });
}

// お気に入りに追加（手動入力用）
function addFavoriteManual() {
    const title = favoriteTitleInput.value.trim();
    const url = favoriteUrlInput.value.trim();

    if (!title || !url) {
        alert('サイトのタイトルとURLを両方入力してください！');
        return;
    }
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        alert('URLは「https://」または「http://」で始まる正しい形式で入力してください！');
        return;
    }

    const favorites = loadFavorites();
    if (favorites.some(fav => fav.url === url)) {
        alert(`「${title}」は既にお気に入りに追加されています！`);
        return;
    }

    favorites.push({ title, url });
    saveFavorites(favorites);
    displayFavorites();

    alert(`「${title}」をお気に入りに追加しました！`);
    favoriteTitleInput.value = '';
    favoriteUrlInput.value = '';
}

// お気に入りから削除
function removeFavorite(urlToRemove) {
    let favorites = loadFavorites();
    favorites = favorites.filter(fav => fav.url !== urlToRemove);
    saveFavorites(favorites);
    displayFavorites();
    alert('お気に入りから削除しました。');
}

// ====== 外部検索機能 ======
function performExternalSearch() {
    const query = externalSearchInput.value.trim();
    if (!query) {
        alert('検索キーワードを入力してください！');
        return;
    }
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query + " ゲーム攻略")}`;
    window.open(searchUrl, '_blank');
}

// ====== イベントリスナー ======
externalSearchButton.addEventListener('click', performExternalSearch);
externalSearchInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') performExternalSearch();
});

addFavoriteManualButton.addEventListener('click', addFavoriteManual);
favoriteTitleInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') favoriteUrlInput.focus();
});
favoriteUrlInput.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') addFavoriteManual();
});

// 起動時にお気に入り表示
document.addEventListener('DOMContentLoaded', displayFavorites);
