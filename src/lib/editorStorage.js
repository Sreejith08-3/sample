const PAGE_KEY = 'editorPage';
const PAGE_LIST_KEY = 'editorPages';

export const exportPageJson = (snapshot) => JSON.stringify(snapshot);

export const importPageJson = (rawValue) => {
    if (!rawValue) {
        return null;
    }

    try {
        const parsed = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue;

        if (!parsed || typeof parsed !== 'object' || !parsed.content) {
            return null;
        }

        return parsed;
    } catch {
        return null;
    }
};

export const createDefaultDoc = () => ({
    type: 'doc',
    content: [],
});

export const createStarterDoc = () => ({
    type: 'doc',
    content: [
        {
            type: 'headingBlock',
            content: [{ type: 'text', text: 'Acme Co - Website Redesign' }],
        },
        {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Proposal accepted: July 20, 2025' }],
        },
        {
            type: 'todo',
            attrs: {
                tasks: [
                    { text: 'Complete onboarding questionnaire', desc: 'Share goals, scope, and key contacts.', done: false },
                    { text: 'Upload your brand assets', desc: 'Add logos, fonts, and any existing brand guidelines.', done: false },
                ],
            },
        },
        {
            type: 'fileUpload',
            attrs: {
                files: [
                    { name: 'Brand guidelines.pdf', size: 0, type: 'application/pdf' },
                    { name: 'Company report.pdf', size: 0, type: 'application/pdf' },
                ],
            },
        },
        {
            type: 'calendar',
            attrs: {
                selectedDate: new Date().toISOString(),
            },
        },
        {
            type: 'headingBlock',
            content: [{ type: 'text', text: 'Research, setup & strategy alignment' }],
        },
        {
            type: 'paragraph',
            content: [
                {
                    type: 'text',
                    text: 'We will align on goals, review the current funnel, and prepare the first delivery milestones.',
                },
            ],
        },
        {
            type: 'headingBlock',
            content: [{ type: 'text', text: 'Kickoff Strategy Call' }],
        },
        {
            type: 'paragraph',
            content: [{ type: 'text', text: 'Sept 5, 11:00 AM' }],
        },
    ],
});

export const createPageSnapshot = (content, existingId = null) => ({
    id: existingId ?? `page-${Date.now()}`,
    savedAt: new Date().toISOString(),
    content,
});

export const loadLatestPage = () => {
    if (typeof window === 'undefined') {
        return null;
    }

    const latest = window.localStorage.getItem(PAGE_KEY);
    return importPageJson(latest);
};

export const loadSavedPages = () => {
    if (typeof window === 'undefined') {
        return [];
    }

    try {
        const raw = window.localStorage.getItem(PAGE_LIST_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed.map(importPageJson).filter(Boolean) : [];
    } catch {
        return [];
    }
};

export const savePageSnapshot = (snapshot) => {
    if (typeof window === 'undefined') {
        return;
    }

    const pages = loadSavedPages();
    const remainingPages = pages.filter((page) => page.id !== snapshot.id);
    const nextPages = [snapshot, ...remainingPages].slice(0, 10);

    window.localStorage.setItem(PAGE_KEY, exportPageJson(snapshot));
    window.localStorage.setItem(PAGE_LIST_KEY, JSON.stringify(nextPages.map((page) => importPageJson(page))));
};

export const updatePageSnapshot = (pageId, updater) => {
    if (typeof window === 'undefined') {
        return null;
    }

    const pages = loadSavedPages();
    const nextPages = pages.map((page) => {
        if (page.id !== pageId) {
            return page;
        }

        const nextContent = typeof updater === 'function' ? updater(page.content) : updater;
        return createPageSnapshot(nextContent, page.id);
    });

    const updatedPage = nextPages.find((page) => page.id === pageId) ?? null;
    window.localStorage.setItem(PAGE_LIST_KEY, JSON.stringify(nextPages.map((page) => importPageJson(page))));

    const latest = loadLatestPage();
    if (latest?.id === pageId && updatedPage) {
        window.localStorage.setItem(PAGE_KEY, exportPageJson(updatedPage));
    }

    return updatedPage;
};

export const updatePageBlock = (pageId, blockIndex, nextBlock) =>
    updatePageSnapshot(pageId, (content) => {
        if (!content || !Array.isArray(content.content)) {
            return content;
        }

        const nextContent = content.content.map((block, index) => {
            if (index !== blockIndex) {
                return block;
            }

            return typeof nextBlock === 'function' ? nextBlock(block) : nextBlock;
        });

        return {
            ...content,
            content: nextContent,
        };
    });

export const appendPageBlock = (pageId, block) =>
    updatePageSnapshot(pageId, (content) => ({
        ...(content ?? createDefaultDoc()),
        content: [...(Array.isArray(content?.content) ? content.content : []), block],
    }));

export const deletePageSnapshot = (pageId) => {
    if (typeof window === 'undefined') {
        return;
    }

    const nextPages = loadSavedPages().filter((page) => page.id !== pageId);
    window.localStorage.setItem(PAGE_LIST_KEY, JSON.stringify(nextPages.map((page) => importPageJson(page))));

    const latest = loadLatestPage();
    if (latest?.id === pageId) {
        if (nextPages[0]) {
            window.localStorage.setItem(PAGE_KEY, exportPageJson(nextPages[0]));
        } else {
            window.localStorage.removeItem(PAGE_KEY);
        }
    }
};
