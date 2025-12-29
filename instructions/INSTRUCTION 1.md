# **Diplomat – V1 Product Specification**

Diplomat is an AI-powered assistant designed to transform informal, unstructured, tone-inaccurate, or poorly written workplace chat messages into **clear, well-structured, professional, and polite communication**—optimized primarily for **Slack**.

---

## **1. Product Summary**

Diplomat helps users instantly rewrite draft messages into polished, business-appropriate text without switching contexts. Its goal is to streamline workplace communication, reduce friction, and save time when crafting longer messages that require clarity, structure, and a constructive tone.

---

## **2. Problem Statement**

Writing a well-crafted Slack message—especially one that is longer, meaningful, or requests information/ETAs—can be surprisingly time-consuming. Users often struggle with:

- structuring thoughts clearly
    
- maintaining good grammar and punctuation
    
- ensuring a professional, non-rude, non-toxic tone
    
- explaining the context, purpose, and asks succinctly
    

Composing such a message can take **minutes to hours**, often interrupting workflow and focus.

---

## **3. Value Proposition**

Diplomat uses LLMs to convert messy, unclear, or poorly structured drafts into **clean, concise, professional-grade workplace messages**.  
It eliminates the need to manually tune prompts or switch to external tools.

---

## **4. Why Not Use ChatGPT (or similar) Directly?**

Although generic LLM tools _can_ rewrite messages, they introduce two major problems:

1. **Context Switching**  
    Users must leave Slack, open a separate tool, and paste messages back and forth.
    
2. **Prompt Overhead**  
    Users must repeatedly write instructions like:  
    _"Rewrite this professionally, improve structure, ensure polite tone…"_
    

Diplomat removes these frictions by providing:

- A **pre-tuned, customizable system prompt** optimized specifically for workplace message reformulation
    
- A **Slack-native interaction model**, so users invoke it inline without leaving Slack
    

---

## **5. Jobs To Be Done**

### **Primary JTBD**

> _When I’m writing a long Slack message to colleagues, I want to quickly transform my rough draft into a clear, well-structured, grammatically correct, and professional message—so I communicate effectively without spending excessive time polishing it._

### **Supporting JTBD**

> _When I use an LLM to improve a message, I don’t want to lose focus by switching between tools or contexts._

---

## **6. Target Audience**

- Professionals working in business or technical environments
    
- Users who frequently write multi-paragraph or complex Slack messages
    
- Anyone who wants to ensure clarity, correctness, and non-toxic communication
    

---

## **7. Usage Context**

- Diplomat is accessed **within Slack**, likely via:
    
    - a slash command (e.g., `/diplomat`)
        
    - a message action (e.g., _“Rewrite with Diplomat”_)
        
    - a context menu or shortcut
        

Goal: _Run the reformulation without leaving Slack or losing the original message context._

---

## **8. Core Functional Requirements (V1)**

### **8.1 Message Reformulation**

Given a raw user draft, the system should return:

- A well-structured message
    
- Correct grammar, punctuation, and readability
    
- A professional, polite, constructive tone
    
- Clear expression of:
    
    - what the user is writing about
        
    - key details
        
    - any requests, ETAs, or expectations
        

Message must remain **faithful to the user’s intended meaning** without adding unrelated content.

---

### **8.2 Slack Integration**

- Provide a simple invocation mechanism (slash command or message action).
    
- Avoid forcing the user out of Slack.
    
- Support multi-line, long-form messages.
    

---

### **8.3 Customizable System Prompt**

- App ships with a pre-designed system prompt optimized for workplace rewriting.
    
- Users should be able to view and optionally adjust the system prompt.
    

---

### **8.4 LLM Model Support**

Initial supported models:

- **OpenAI GPT-5.1**
    
- **Anthropic Claude 4.5 Sonnet**
    
- **Google Gemini 3 Pro**
    

Design must allow:

- Adding new models easily
    
- Swapping between models
    
- Setting a default model (configurable)
    

---

### **8.5 Language Support**

- **English only in V1**
    
- Architecture should not block adding more languages later
    

---

## **9. Non-Functional Requirements**

- **Speed**: Response time should be fast enough to feel “inline” with Slack usage.
    
- **Tone Safety**: Output must be non-toxic, polite, and appropriate for professional settings.
    
- **Preservation of Intent**: Message meaning must not drift.
    
- **Minimal hallucination**: No invented facts or commitments.
    

---

## **10. Future Extensions (Not Required for V1)**

- Support for additional apps (Teams, email clients, Notion, etc.)
    
- Browser extensions
    
- Tone presets (e.g., concise, empathetic, assertive)
    
- Message analysis (e.g., sentiment warnings)
    
- Multi-language expansion
    

---

## **11. Example Interaction (Illustrative Only)**

**User draft:**

> I don’t get why this is still not done. You said last week it would be finished. Can you finally give me an ETA??

**Diplomat output:**

> Hi team,
> 
> Checking in on the status of this task. Last week we discussed that it might be completed by now—could you please share an updated ETA?
> 
> Thanks!

---

## **12. Deliverable for Claude**

Claude should use this specification to:

- Implement V1 of Diplomat
    
- Produce clean, modular code
    
- Suggest system prompts optimized for the rewriting task
    
- Integrate with Slack’s message actions / slash commands
    
- Provide architecture ready for multi-model LLM support