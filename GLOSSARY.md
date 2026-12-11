# ShopSense

An AI-powered electronics catalog and product knowledge assistant that answers shopper questions from verified catalog data and product documentation.

## Language

**Product**:
An electronics item in the catalog whose authoritative commercial attributes (price, stock, brand, category) and specifications are maintained in the catalog store.
_Avoid_: SKU, item, listing, goods

**Category**:
A top-level grouping of **Product** items used for catalog browsing and scoped assistance.
_Avoid_: Department, collection, shelf, tag

**Product Document**:
A reference document belonging to a **Product**, typed as a manual, spec sheet, warranty, or FAQ.
_Avoid_: Attachment, knowledge file, doc file

**Chunk**:
A bounded segment of a **Product Document** indexed for retrieval, carrying a **Locator** and never crossing section or FAQ Q&A boundaries.
_Avoid_: Passage, snippet, segment, token window

**Locator**:
The human-readable position of a **Chunk** within its **Product Document**, identifying either a section heading or a page number.
_Avoid_: Offset, pointer, position, anchor

**Source Card**:
A UI card shown beneath an answer displaying the cited **Chunk** text along with its **Product Document** title, document type, and **Locator**.
_Avoid_: Reference card, evidence box, citation card

**Citation**:
An inline numbered reference inside a **Grounded Answer** linking a sentence to the specific retrieved **Chunk** and **Source Card** that supports it.
_Avoid_: Footnote, reference link, source tag

**Chat Session**:
A persisted conversation thread of user questions and assistant responses, carrying an active scope across turns.
_Avoid_: Thread, conversation, chat log

**Scoped Chat**:
A **Chat Session** constrained to a single **Product**, a single **Category**, or the entire catalog, ensuring every retrieved **Chunk** and catalog lookup stays within that boundary.
_Avoid_: Filtered chat, locked mode, context window

**Grounded Answer**:
An assistant response supported by retrieved **Chunk** evidence from **Product Document** sources, with every factual claim backed by a **Citation**.
_Avoid_: RAG answer, verified reply, doc answer

**Ungrounded Answer**:
An assistant response returned without supporting **Product Document** retrieval, either because a commercial question was answered directly from catalog records or because retrieval found no relevant **Chunk** evidence.
_Avoid_: Fallback answer, hallucination, unverified reply
