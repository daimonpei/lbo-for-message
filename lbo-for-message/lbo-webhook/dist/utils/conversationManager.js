"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConversationState = getConversationState;
exports.setConversationState = setConversationState;
exports.clearConversationState = clearConversationState;
exports.checkMessageSetTrigger = checkMessageSetTrigger;
exports.getCurrentFlowStep = getCurrentFlowStep;
exports.initializeConversation = initializeConversation;
exports.updateConversationState = updateConversationState;
exports.cleanupOldConversations = cleanupOldConversations;
const conversationStates = new Map();
function getConversationState(userId) {
    return conversationStates.get(userId) || null;
}
function setConversationState(userId, state) {
    conversationStates.set(userId, state);
}
function clearConversationState(userId) {
    conversationStates.delete(userId);
}
function checkMessageSetTrigger(text, messageSets) {
    console.log('checkMessageSetTrigger called with text:', text);
    for (const [setName, messageSet] of Object.entries(messageSets)) {
        console.log(`Checking message set: ${setName}`);
        console.log(`Triggers for ${setName}:`, messageSet.triggers);
        for (const trigger of messageSet.triggers) {
            console.log(`Checking trigger: "${trigger}" against text: "${text}"`);
            if (text.includes(trigger)) {
                console.log(`Match found! Trigger: "${trigger}" in text: "${text}"`);
                return setName;
            }
        }
    }
    console.log('No triggers matched');
    return null;
}
function getCurrentFlowStep(messageSet, stepNumber) {
    return messageSet.flow.find(step => step.step === stepNumber) || null;
}
function initializeConversation(userId, messageSetName) {
    const state = {
        userId,
        currentSet: messageSetName,
        currentStep: 1,
        collectedData: {},
        lastActivity: Date.now()
    };
    setConversationState(userId, state);
    return state;
}
function updateConversationState(userId, updates) {
    const currentState = getConversationState(userId);
    if (currentState) {
        const updatedState = { ...currentState, ...updates, lastActivity: Date.now() };
        setConversationState(userId, updatedState);
    }
}
function cleanupOldConversations() {
    const thirtyMinutesAgo = Date.now() - (30 * 60 * 1000);
    for (const [userId, state] of conversationStates.entries()) {
        if (state.lastActivity < thirtyMinutesAgo) {
            conversationStates.delete(userId);
        }
    }
}
//# sourceMappingURL=conversationManager.js.map