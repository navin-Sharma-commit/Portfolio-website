// All words on the site live here. Run `node build.mjs` after editing.
export const site = {
  name: 'Navin Sharma', title: 'Senior mobile and generative AI engineer', email: 'navin.sharma780@gmail.com',
  phone: '+91 98106 59869', tel: '+919810659869', linkedin: 'https://linkedin.com/in/navin-sharma-85034030',
  resume: 'assets/navin-sharma-resume.pdf',
  place: 'Noida, India',
  heroPhoto: '', // a cut-out photo with a transparent background, e.g. 'assets/navin-cutout.png'. Replaces the 3D pins on Home.
  portrait: '' // an ordinary photo, e.g. 'assets/portrait.jpg'. Used in the Home tiles and drawn in pins on About.
};

export const home = {
  // How the chatbot describes you. Write it as "Navin ...", because the chatbot is not you.
  forChat: ['Navin started with native iOS apps in 2014 and later moved into generative AI. He still works in both.', 'Navin has led iOS and Android development for a global calling and eSIM platform, and has built production RAG systems, chatbots, voice assistants and multi-agent workflows.', 'Navin works with Swift, SwiftUI, Kotlin, Python, FastAPI and LangGraph, and cares about software that is maintainable, observable and ready for production.', 'Navin worked at VR Telecom for about six years, his longest role so far.'],
  does: ['Multi-agent systems', 'Document search (RAG)', 'Voice assistants', 'iOS and Android apps', 'FastAPI backends'],
  statement: 'I build AI systems and mobile apps that hold up in real use. Answers with a source, calls that connect across borders, and text that still fits at twice the size.',
  about: ['I’m Navin Sharma, a senior mobile and generative AI engineer in Noida, India. I started with native iOS apps in 2014, and that is still where my standards come from.', 'Since then I have led iOS and Android development for a global calling and eSIM platform, and built production RAG systems, chatbots, voice assistants and multi-agent workflows.', 'I work with Swift and SwiftUI, Kotlin, Python, FastAPI and LangGraph, and I care about software that is maintainable, observable and ready for production.'],
  services: [
    { name: 'Multi-agent systems', tags: ['LangGraph', 'Tool calling', 'Shared state'], img: 'agents', href: 'project-agents.html' },
    { name: 'iOS and Android apps', tags: ['Swift', 'SwiftUI', 'Kotlin'], img: 'mobimi', href: 'project-mobimi.html' },
    { name: 'Document search', tags: ['RAG', 'LangChain', 'FastAPI'], img: 'rag', href: 'project-documents.html' },
    { name: 'Voice assistants', tags: ['Whisper', 'Llama 3', 'Text-to-speech'], img: 'voice', href: 'project-voice.html' }
  ],
  logos: [['Intellias', 'intellias.svg', 342, 68], ['VR Telecom', 'vr-telecom.png', 620, 289], ['Mobimi', 'mobimi-icon.png', 240, 240], ['Quick Link', 'quicklink.png', 260, 152], ['Kleward'], ['Myzeal'], ['zooplus for iOS']]
};

export const projects = [
  {
    id: 'agents', file: 'project-agents.html', cat: 'ai', name: 'Multi-agent assistant', kind: 'Agentic AI',
    short: 'Specialist agents that split up a request, share what they find, and recover when a step fails.',
    lead: 'One orchestrator, several specialists. A LangGraph system that handles research, document analysis, information retrieval and task execution.',
    facts: [['Built with', 'LangGraph, LangChain, OpenAI, FastAPI'], ['What it handles', 'Routing, shared state, tool calls, memory, fallbacks']],
    demo: { title: 'Follow a request', text: 'Pick a request and watch the orchestrator pass it around. Then break an agent and see what happens.', note: 'This is a scripted walkthrough of the design. No model is running on this page.' },
    points: ['Designed and developed a multi-agent system with LangGraph and OpenAI models for automated research, document analysis, information retrieval and task execution.', 'Implemented agent orchestration, state management, tool calling, conditional routing and agent-to-agent workflows.', 'Integrated RAG, embeddings and vector databases so responses are grounded in real context.', 'Developed FastAPI REST APIs to plug the workflow into other products, with prompt engineering, memory, error handling and fallback mechanisms.'],
    tags: ['Python', 'LangGraph', 'LangChain', 'OpenAI', 'RAG', 'Vector databases', 'FastAPI', 'REST APIs', 'Prompt engineering']
  },
  {
    id: 'mobimi', file: 'project-mobimi.html', cat: 'mobile', name: 'Mobimi', kind: 'iOS and Android',
    short: 'International calling and eSIMs in one app, for people who live and travel across borders.',
    lead: 'International calling and eSIM management for iOS and Android, built at VR Telecom with Swift, Kotlin and Kotlin Multiplatform.',
    facts: [['Built with', 'Swift, Kotlin, KMP, Linphone SDK'], ['Where', 'VR Telecom']],
    link: ['https://play.google.com/store/apps/details?id=com.vrmobi', 'See Mobimi on Google Play'],
    demo: { title: 'Place a call', text: 'Choose two cities. The line is the shortest route, and the delay is the least physics allows through fibre. Everything an app adds comes on top.', note: 'Delay assumes light in fibre at about 200,000 km per second along a straight great-circle route. Real routes are longer.' },
    points: ['Designed and developed a secure international VoIP calling and eSIM management platform for iOS and Android using Swift, Kotlin and Kotlin Multiplatform.', 'Integrated the Linphone SDK for SIP voice calling with HD audio quality and low-latency communication.', 'Implemented eSIM activation, provisioning workflows, push notifications, contact synchronisation, chat and account management.', 'Built a scalable MVVM architecture with REST APIs, Firebase Analytics, Crashlytics, and App Store and Play Store deployment.', 'Optimised performance, battery usage and network reliability across global markets.'],
    tags: ['Swift', 'Kotlin', 'Kotlin Multiplatform', 'Linphone SDK', 'SIP', 'eSIM', 'MVVM', 'REST APIs', 'Firebase', 'Crashlytics']
  },
  {
    id: 'rag', file: 'project-documents.html', cat: 'ai', name: 'Document intelligence', kind: 'Retrieval',
    short: 'Ask a question, get an answer drawn from your own PDFs, Word files and web pages.',
    lead: 'An enterprise retrieval platform that reads PDFs, Word files, text and web pages, then answers questions from what they actually say.',
    facts: [['Built with', 'LangChain, OpenAI, Hugging Face, FastAPI, Docker'], ['Reads', 'PDF, DOCX, TXT and web content']],
    demo: { title: 'Ask my résumé', text: 'My résumé has been split into passages. Type a question and the closest ones rise to the top as you write.', note: 'Real search, running in your browser with keyword ranking (BM25). The production platform uses embeddings and a language model on top.' },
    points: ['Built an enterprise-grade retrieval-augmented generation (RAG) platform for intelligent document search and question answering.', 'Designed the end-to-end pipeline: ingestion, parsing, chunking, embedding generation, vector storage, semantic retrieval and LLM integration.', 'Supported PDF, DOCX, TXT and web content.', 'Used LangChain, OpenAI APIs, Hugging Face models and vector databases to generate answers in context.', 'Designed scalable APIs and deployment pipelines with FastAPI, Docker and cloud infrastructure.'],
    tags: ['LangChain', 'OpenAI APIs', 'Hugging Face', 'Vector databases', 'Embeddings', 'Semantic search', 'FastAPI', 'Docker']
  },
  {
    id: 'voice', file: 'project-voice.html', cat: 'ai', name: 'Voice assistant', kind: 'Conversational AI',
    short: 'You talk, it listens, thinks and talks back, quickly enough to feel like a conversation.',
    lead: 'A speech-to-speech assistant. Whisper turns speech into text, Llama 3 on Groq writes the reply, and text-to-speech says it out loud.',
    facts: [['Built with', 'Whisper, Llama 3, Groq, Streamlit'], ['Input', 'Voice or text, with streamed replies']],
    demo: { title: 'Hear it answer', text: 'Ask the first question, then the follow-up. The second one only makes sense if the assistant remembers the first.', note: 'Questions and answers are scripted. The voice is the one built into your browser.' },
    points: ['Developed an end-to-end conversational assistant using Whisper for speech-to-text, Llama 3 through the Groq API for responses, and text-to-speech synthesis.', 'Supported voice and text input with real-time streaming responses.', 'Implemented conversation memory, prompt engineering strategies and context-aware responses.', 'Built an interactive Streamlit interface and optimised the inference pipeline for low latency.', 'Integrated REST APIs and monitoring tools for scalable deployment and observability.'],
    tags: ['Whisper', 'Llama 3', 'Groq API', 'Text-to-speech', 'Streamlit', 'REST APIs', 'Prompt engineering']
  },
  {
    id: 'zooplus', file: 'project-zooplus.html', cat: 'mobile', name: 'zooplus for iOS', kind: 'iOS and e-commerce',
    short: 'Pet shopping that still works when you need text twice the size.',
    lead: 'Feature work on the zooplus iOS shopping app at Intellias: product pages, stability, and text that scales to 200% without breaking.',
    facts: [['Built with', 'Swift, SwiftUI, UIKit, XCTest'], ['Where', 'Intellias, since September 2026']],
    demo: { title: 'Turn the text up', text: 'Drag the text size to 200%. Then switch the layout fixes off to see what many people get in apps that skip this work.', note: 'An invented product page, made to show the technique. It is not a zooplus screen.' },
    points: ['Developing and maintaining features of the zooplus iOS app with Swift, SwiftUI and UIKit.', 'Implementing and improving Product Detail Page functionality.', 'Adding accessibility improvements, including Dynamic Type support up to 200%.', 'Integrating backend services through REST APIs.', 'Improving performance and stability through unit testing, debugging and code review.'],
    tags: ['Swift', 'SwiftUI', 'UIKit', 'Xcode', 'XCTest', 'REST APIs', 'Dynamic Type', 'Git', 'Bitbucket', 'Jira']
  },
  {
    id: 'mediscan', file: 'project-mediscan.html', cat: 'ai', name: 'MediScan AI', kind: 'Medical language AI',
    short: 'Long medical reports made searchable, with every answer tied to the line it came from.',
    lead: 'A medical-domain assistant built on BioMedLM, PubMed datasets and retrieval, made to find and summarise what is in a report.',
    facts: [['Built with', 'BioMedLM, PubMed datasets, RAG'], ['Measured on', 'Answer accuracy and hallucinations']],
    demo: { title: 'Check the source', text: 'Ask about the sample report. Each answer points to the sentence behind it, and if the report does not say, neither does the assistant.', note: 'The report is made up and the answers are scripted. This is an engineering example, not medical advice.' },
    points: ['Developed a medical-domain conversational assistant using BioMedLM, PubMed datasets and retrieval-augmented generation.', 'Built a domain-specific retrieval pipeline for finding and summarising medical information accurately.', 'Implemented semantic search, medical document indexing and context-aware responses.', 'Applied prompt engineering and RLHF concepts to improve quality, relevance and safety.', 'Designed secure APIs and evaluation workflows to measure answer accuracy and reduce hallucinations.'],
    tags: ['BioMedLM', 'PubMed datasets', 'RAG', 'Semantic search', 'Prompt engineering', 'RLHF concepts', 'Evaluation']
  }
];

export const jobs = [
  { id: 'myzeal', company: 'Myzeal IT Solution', role: 'iOS Developer', dates: 'February 2014 to April 2015', short: '2014 to 2015', place: 'India',
    points: ['Developed iOS features across multiple client apps.', 'Wrote unit tests and fixed performance bottlenecks.', 'Improved performance and stability while adopting new iOS frameworks and patterns.'] },
  { id: 'kleward', company: 'Kleward Consulting', role: 'Senior iOS Developer', dates: 'April 2015 to December 2017', short: '2015 to 2017', place: 'India',
    points: ['Built advanced iOS applications from scratch.', 'Integrated third-party SDKs, REST APIs and analytics.', 'Improved app performance and stability, and kept adopting new iOS frameworks and patterns.'] },
  { id: 'quicklink', company: 'Quick Link Consultancy', role: 'Senior iOS Developer', dates: 'April 2018 to October 2019', short: '2018 to 2019', place: 'India', logo: ['quicklink.png', 260, 152],
    points: ['Designed and built advanced iOS applications, working with cross-functional teams on feature delivery.', 'Implemented MVVM and MVC architectures, and integrated REST APIs, Firebase and push notifications (APNS).', 'Ran unit testing and performance optimisation, and mentored junior iOS developers.'] },
  { id: 'vrtelecom', company: 'VR Telecom', role: 'Senior Mobile and Generative AI Engineer', dates: 'December 2019 to January 2026', short: '2019 to 2026', place: 'Remote, Spain and India', logo: ['vr-telecom.png', 620, 289],
    groups: [
      ['Mobile engineering', ['Led iOS and Android development with Swift, SwiftUI, Objective-C and Kotlin.', 'Developed Mobimi, a global VoIP and eSIM platform.', 'Implemented SIP calling, push notifications, Firebase and a payment gateway.']],
      ['Generative AI, more than 3.8 years', ['Designed and developed enterprise applications using GPT-4, Claude, Gemini, Llama 3 and Mistral.', 'Built production-grade RAG systems with LangChain, LlamaIndex, FAISS, ChromaDB and OpenAI embeddings.', 'Developed chatbots with streaming responses, conversation memory and tool calling.', 'Built a voice assistant with Whisper, LLM inference and text-to-speech.', 'Developed document intelligence pipelines for PDF, DOCX, CSV and web content.', 'Designed FastAPI services, and used Docker for deployment and scalable inference.', 'Optimised token usage, prompt latency and retrieval accuracy.', 'Developed evaluation pipelines to reduce hallucinations, with LangSmith and monitoring tools.']]
    ], see: ['mobimi'] },
  { id: 'intellias', company: 'Intellias', role: 'Senior Gen AI Engineer', dates: 'September 2026 to now', short: 'Since 2026', place: 'Remote, Spain and India', logo: ['intellias.svg', 342, 68],
    points: ['Developing and maintaining the zooplus iOS shopping app with Swift, SwiftUI and UIKit.', 'Implementing and improving Product Detail Page functionality.', 'Adding accessibility improvements, including Dynamic Type support up to 200%.', 'Integrating backend services through REST APIs.', 'Improving performance and stability with unit testing, debugging and code review.', 'Working with cross-functional teams in Agile, using Git and Bitbucket.'], see: ['zooplus'] }
];

// used: project ids, plus 'vrtelecom' or 'quicklink' where the résumé names the tool under that role
export const stack = [
  { name: 'Agentic AI', tools: [['LangGraph', 'agents'], ['LangChain', 'agents rag vrtelecom'], ['Multi-agent systems', 'agents'], ['Agent orchestration', 'agents'], ['Workflow design', 'agents'], ['Conditional routing', 'agents'], ['Shared state management', 'agents'], ['Tool calling', 'agents vrtelecom'], ['Function calling', ''], ['Agent-to-agent communication', 'agents']] },
  { name: 'Generative AI', tools: [['OpenAI GPT-4', 'agents rag vrtelecom'], ['Claude', 'vrtelecom'], ['Gemini', 'vrtelecom'], ['Llama 3', 'voice vrtelecom'], ['Mistral', 'vrtelecom'], ['RAG', 'agents rag mediscan vrtelecom'], ['Prompt engineering', 'agents voice mediscan vrtelecom'], ['Conversation memory', 'agents voice vrtelecom'], ['Hugging Face', 'rag vrtelecom']] },
  { name: 'Retrieval and NLP', tools: [['LlamaIndex', 'vrtelecom'], ['FAISS', 'vrtelecom'], ['ChromaDB', 'vrtelecom'], ['Vector embeddings', 'agents rag vrtelecom'], ['Semantic search', 'rag mediscan vrtelecom'], ['Whisper', 'voice vrtelecom'], ['BERT', ''], ['mBERT', ''], ['Named entity recognition', ''], ['Text summarisation', 'mediscan']] },
  { name: 'iOS and mobile', tools: [['Swift', 'mobimi zooplus vrtelecom'], ['SwiftUI', 'zooplus vrtelecom'], ['UIKit', 'zooplus'], ['Objective-C', 'vrtelecom'], ['Kotlin', 'mobimi vrtelecom'], ['MVVM', 'mobimi quicklink'], ['MVC', 'quicklink'], ['Core Data', ''], ['MapKit', ''], ['URLSession', ''], ['Cocoa Touch', ''], ['Clean Architecture', ''], ['SOLID principles', ''], ['Dependency injection', ''], ['Coordinator pattern', '']] },
  { name: 'Backend', tools: [['Python', 'agents'], ['FastAPI', 'agents rag vrtelecom'], ['REST APIs', 'agents mobimi voice zooplus quicklink'], ['WebSockets', '']] },
  { name: 'Machine learning', tools: [['PyTorch', ''], ['TensorFlow', ''], ['Keras', ''], ['Scikit-learn', ''], ['XGBoost', ''], ['Core ML', ''], ['TensorFlow Lite', '']] },
  { name: 'MLOps and cloud', tools: [['Docker', 'rag vrtelecom'], ['LangSmith', 'vrtelecom'], ['Kubernetes', ''], ['MLflow', ''], ['Kubeflow', ''], ['Google Vertex AI', ''], ['ML CI/CD', '']] },
  { name: 'Data and tools', tools: [['Git', 'zooplus'], ['Bitbucket', 'zooplus'], ['Xcode', 'zooplus'], ['XCTest', 'zooplus'], ['Firebase', 'mobimi quicklink vrtelecom'], ['SQL', ''], ['Pandas', ''], ['NumPy', ''], ['Apache Spark', ''], ['Kafka', ''], ['GitHub', ''], ['Instruments', ''], ['Postman', '']] }
];
