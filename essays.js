// A link to one essay (essays.html#its-id) opens that card.
(() => {
    const openLinked = () => {
        const card = document.getElementById(location.hash.slice(1));
        const fold = card && card.querySelector('.essay-fold');
        if (!fold || !card.classList.contains('essay-card')) return;
        fold.open = true;
        card.scrollIntoView();
    };
    window.addEventListener('hashchange', openLinked);
    openLinked();
})();

// Each PDF sits in a collapsed section. When it is first opened on a desktop with a mouse or trackpad,
// show the PDF inline so it can be scrolled. Phones and tablets keep the first-page preview,
// because their browsers show only one page or nothing.
(() => {
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!desktop || navigator.pdfViewerEnabled === false) return;
    document.querySelectorAll('.pdf-collapse').forEach(section => {
        section.addEventListener('toggle', () => {
            const box = section.querySelector('.pdf-frame');
            if (!section.open || box.classList.contains('embedded')) return;
            const frame = document.createElement('iframe');
            const url = box.dataset.pdf;
            frame.src = url + (url.includes('#') ? '&' : '#') + 'view=FitH';
            frame.title = box.dataset.title + ' (PDF)';
            box.classList.add('embedded');
            box.replaceChildren(frame);
        });
    });
})();
