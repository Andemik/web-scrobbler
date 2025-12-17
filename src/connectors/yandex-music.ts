export {};

setupConnector();

function setupConnector(): void {
    setupNewConnector();
}

function setupNewConnector(): void {
    // Контейнер плеера
    Connector.playerSelector = 'div[class*="PlayerBarDesktopWithBackgroundProgressBar_description__"]';

    // Название трека
    Connector.getTrack = (): string | null => {
        const player = document.querySelector(Connector.playerSelector);
        if (!player) return null;
        
        const titleSpan = player.querySelector('span[class*="Meta_title__"]');
        return titleSpan?.textContent?.trim() || null;
    };

    Connector.getArtist = (): string | null => {
        const player = document.querySelector(Connector.playerSelector);
        if (!player) return null;
        
        // Ищем внутри плеера
        const artistSpan = player.querySelector('span[class*="Meta_artistCaption__"]');
        return artistSpan?.textContent?.trim() || null;
    };
	
    // Обложка трека
    Connector.getTrackArt = (): string | null => {
        const img = document.querySelector('img[class*="PlayerBarDesktopWithBackgroundProgressBar_cover__"]');
        const src = img?.getAttribute('src');
        return src ? src.replace(/100x100/, '600x600') : null;  // Яндекс даёт 100x100, апскейлим
    };

    // Текущее время
    Connector.getCurrentTime = (): number | null => {
        const el = document.querySelector('span[class*="Timecode_root_start__"]');
        const text = el?.textContent?.trim();
        if (!text || !text.includes(':')) return null;
        const [m, s] = text.split(':').map(Number);
        return Number.isNaN(m) || Number.isNaN(s) ? null : m * 60 + s;
    };

    // Длительность
    Connector.getDuration = (): number | null => {
        const el = document.querySelector('span[class*="Timecode_root_end__"]');
        const text = el?.textContent?.trim();
        if (!text || !text.includes(':')) return null;
        const [m, s] = text.split(':').map(Number);
        return Number.isNaN(m) || Number.isNaN(s) ? null : m * 60 + s;
    };

    // Воспроизведение (пауза = играет)
    Connector.isPlaying = (): boolean => {
        return document.querySelector('button[aria-label="Пауза"]') !== null;
    };

    // Наблюдатель
    const observer = new MutationObserver(() => Connector.onStateChanged());
    const rootNode = document.body;  // На весь body, чтобы ловить загрузку плеера
    observer.observe(rootNode, { childList: true, subtree: true, attributes: true });

    // Поллинг fallback
    setInterval(() => Connector.onStateChanged(), 2000);

    Connector.onStateChanged();
}
