// ==UserScript==
// @name         Harmony Chat Logger - Universal Version (V5-V10)
// @namespace    http://tampermonkey.net/
// @version      1.8
// @description  Logs Q&A and Full Feedback ID for Harmony versions V5-V10
// @match        https://gamma.console.harmony.a2z.com/bc-rag-simulator/*
// @match        https://beta.console.harmony.a2z.com/bc-rag-simulator/*
// @grant        GM_setValue
// @grant        GM_getValue
// ==/UserScript==

(function () {
    'use strict';

    // ... [previous code until getFeedbackId function remains the same] ...

    function getFeedbackId() {
        // Extended version support for feedback ID
        const feedbackSelectors = [
            // Version-specific selectors
            ...Array.from({length: 6}, (_, i) => `.V10_${i}-feedback-id`),
            ...Array.from({length: 6}, (_, i) => `.V9_${i}-feedback-id`),
            ...Array.from({length: 6}, (_, i) => `.V8_${i}-feedback-id`),
            ...Array.from({length: 6}, (_, i) => `.V7_${i}-feedback-id`),
            ...Array.from({length: 6}, (_, i) => `.V6_${i}-feedback-id`),
            '.V10-feedback-id',
            '.V9-feedback-id',
            '.V8-feedback-id',
            '.V7-feedback-id',
            '.V6-feedback-id',
            '.V5-feedback-id',
            // Generic selectors
            '[class*="-feedback-id"]',
            '[data-testid="feedback-id"]',
            '[id*="feedback-id"]',
            '[class*="feedbackId"]',
            '[class*="FeedbackId"]'
        ];

        for (const selector of feedbackSelectors) {
            const element = document.querySelector(selector);
            if (element) {
                const feedbackId = element.textContent.trim();
                console.log('Found Feedback ID:', feedbackId);
                return feedbackId;
            }
        }
        return '';
    }

    function getMessageList() {
        const messageListSelectors = [
            // Version-specific selectors
            ...Array.from({length: 6}, (_, i) => `.V10_${i}-message-list`),
            ...Array.from({length: 6}, (_, i) => `.V9_${i}-message-list`),
            ...Array.from({length: 6}, (_, i) => `.V8_${i}-message-list`),
            ...Array.from({length: 6}, (_, i) => `.V7_${i}-message-list`),
            ...Array.from({length: 6}, (_, i) => `.V6_${i}-message-list`),
            '.V10-message-list',
            '.V9-message-list',
            '.V8-message-list',
            '.V7-message-list',
            '.V6-message-list',
            '.V5-message-list',
            // Generic selectors
            '[id*="messageList"]',
            '[class*="-message-list"]',
            '[data-testid="message-list"]',
            '.message-list',
            '.chat-messages',
            '.messages-container'
        ];

        for (const selector of messageListSelectors) {
            const element = document.querySelector(selector);
            if (element) return element;
        }
        return null;
    }

    function findSubmitButton() {
        const submitButtonSelectors = [
            // Version-specific selectors
            ...Array.from({length: 6}, (_, i) => `.V10_${i}-submit-button`),
            ...Array.from({length: 6}, (_, i) => `.V9_${i}-submit-button`),
            ...Array.from({length: 6}, (_, i) => `.V8_${i}-submit-button`),
            ...Array.from({length: 6}, (_, i) => `.V7_${i}-submit-button`),
            ...Array.from({length: 6}, (_, i) => `.V6_${i}-submit-button`),
            '.V10-submit-button',
            '.V9-submit-button',
            '.V8-submit-button',
            '.V7-submit-button',
            '.V6-submit-button',
            '.V5-submit-button',
            // Generic selectors
            'button[type="submit"]',
            'input[type="submit"]',
            'button#submitButton',
            '[class*="-submit-button"]',
            '[data-testid="submit-button"]',
            // Additional generic patterns
            'button:contains("Submit")',
            'button:contains("Send")',
            '[class*="submitButton"]',
            '[class*="SubmitButton"]'
        ];

        for (const selector of submitButtonSelectors) {
            const button = document.querySelector(selector);
            if (button) return button;
        }
        return null;
    }

    function captureConversationAfterSubmit() {
        const messageList = getMessageList();
        if (!messageList) return;

        const messages = Array.from(messageList.querySelectorAll('div')).filter(div => {
            const text = div.textContent.trim();
            return text && !div.querySelector('textarea') &&
                text !== 'Send' &&
                !text.includes('Latency Metrics') &&
                !text.includes('Reset Count') &&
                !text.includes('Questions:') &&
                !text.includes('Feedback ID:');
        });

        if (messages.length < 2) return;

        const lastIndex = messages.length - 1;
        const response = messages[lastIndex].textContent.trim();
        const question = messages[lastIndex - 1].textContent.trim();
        const feedbackId = getFeedbackId();

        if (!question || !response) return;

        const alreadyExists = conversations.some(conv =>
            conv.question === question && conv.response === response
        );

        if (!alreadyExists) {
            const newConversation = {
                question,
                response,
                feedbackId,
                timestamp: new Date().toISOString()
            };
            conversations.push(newConversation);
            saveConversations();
            console.log('New conversation saved:', newConversation);
        }
    }

    // ... [rest of the code remains the same] ...

    async function initialize() {
        console.log('Initializing universal chat logger (V5-V10)...');
        await loadStoredConversations();
        resetConversationsIfNewDay();
        createDownloadButton();

        // Enhanced mutation observer
        const observer = new MutationObserver(() => {
            const submitBtn = findSubmitButton();
            if (submitBtn && !submitBtn.dataset.loggerInitialized) {
                submitBtn.dataset.loggerInitialized = 'true';
                submitBtn.addEventListener('click', () => {
                    setTimeout(captureConversationAfterSubmit, 2000);
                });
            }
        });

        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            characterData: true
        });

        // Periodic checks
        setInterval(() => {
            if (!document.getElementById('harmony-chat-log-btn')) {
                createDownloadButton();
            }
        }, 2000);

        console.log('Chat logger initialized with', conversations.length, 'stored conversations');
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
})();
