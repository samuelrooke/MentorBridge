// Content for the focus sectors: niches, tips, learning links and guides.
// The niche ids must match server/src/sectors.js and migration 0016.
// Plain advice only: no numbers or claims we can't back up. Links go to well-known free or official sites.

export type FocusSector = 'ict' | 'healthcare' | 'engineering'
export type Niche = { id: string; label: string; description: string }
export type Resource = { label: string; url: string; description: string; niches?: string[] }
export type Guide = { id: string; title: string; intro: string; steps: { title: string; text: string }[] }
export type SectorContent = {
  id: FocusSector
  label: string
  tagline: string
  intro: string
  niches: Niche[]
  internshipTips: string[]
  learningTips: string[]
  resources: Resource[]
  guides: Guide[]
}

export const FOCUS_SECTORS: FocusSector[] = ['ict', 'healthcare', 'engineering']

export const SECTORS: Record<FocusSector, SectorContent> = {
  ict: {
    id: 'ict',
    label: 'ICT',
    tagline: 'Software, data, infrastructure and security',
    intro: 'In an ICT internship you join a team that already has its own code, tools and way of working. The faster you can find your way in a codebase and ask good questions, the sooner you contribute.',
    niches: [
      { id: 'frontend', label: 'Frontend', description: 'Websites and web apps: HTML, CSS, JavaScript, React and similar.' },
      { id: 'backend', label: 'Backend', description: 'Servers, APIs and databases: for example Node.js, Java, C# or Python.' },
      { id: 'fullstack', label: 'Full-stack', description: 'Both the frontend and the backend of an application.' },
      { id: 'mobile', label: 'Mobile', description: 'Apps for iOS and Android, native or with React Native or Flutter.' },
      { id: 'data-analysis', label: 'Data analysis', description: 'SQL, dashboards and reports that help a business decide.' },
      { id: 'data-science', label: 'Data science', description: 'Statistics and models in Python or R to predict or explain.' },
      { id: 'ai-ml', label: 'AI and machine learning', description: 'Training, testing and using machine learning models.' },
      { id: 'cloud-devops', label: 'Cloud and DevOps', description: 'Deploying and running software: cloud platforms, CI/CD, containers.' },
      { id: 'networking', label: 'Networking', description: 'Networks, servers and how systems connect.' },
      { id: 'it-support', label: 'IT support', description: 'Helping colleagues with hardware, accounts and software.' },
      { id: 'cybersecurity', label: 'Cybersecurity', description: 'Finding and fixing weak spots, monitoring and incident response.' },
      { id: 'ux-design', label: 'UX design', description: 'Research, wireframes and designs that make software easy to use.' },
      { id: 'qa-testing', label: 'Testing and QA', description: 'Test plans, automated tests and catching bugs before users do.' },
    ],
    internshipTips: [
      'Put two or three small projects on GitHub, each with a README that says what it does and how to run it.',
      'Before your first day, ask which languages, frameworks and tools the team uses, and install them at home.',
      'Learn the basics of Git well: branches, commits, pull requests and solving a merge conflict.',
      'When you get stuck, try for a fixed time first, then ask. Say what you tried, so the answer is quick.',
      'Read the existing code before you write new code. Following the team’s style matters more than your own.',
      'Keep a short log of what you did each day. It helps in stand-ups and when you write your internship report.',
    ],
    learningTips: [
      'Practise coding problems a little and often. Start with easy problems on arrays, strings and hash maps.',
      'Explain your solution out loud while you solve it. Technical interviews test how you think, not only the answer.',
      'Build one project you care about from start to finish. It teaches more than many half-finished tutorials.',
      'Read error messages fully, then search for the exact message. Most problems have been solved before.',
    ],
    resources: [
      { label: 'LeetCode', url: 'https://leetcode.com/problemset/', description: 'Coding problems to practise for technical interviews. Filter on easy and on a topic.', niches: ['frontend', 'backend', 'fullstack', 'mobile', 'data-science', 'ai-ml'] },
      { label: 'NeetCode', url: 'https://neetcode.io/roadmap', description: 'A roadmap through common interview problems, grouped by pattern, with video explanations.', niches: ['backend', 'fullstack', 'data-science'] },
      { label: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn', description: 'Free courses with projects: web development, JavaScript, Python and data.', niches: ['frontend', 'fullstack', 'data-analysis'] },
      { label: 'The Odin Project', url: 'https://www.theodinproject.com', description: 'A free full-stack curriculum built around real projects.', niches: ['frontend', 'backend', 'fullstack'] },
      { label: 'MDN Web Docs', url: 'https://developer.mozilla.org', description: 'The reference for HTML, CSS and JavaScript.', niches: ['frontend', 'fullstack'] },
      { label: 'roadmap.sh', url: 'https://roadmap.sh', description: 'Step-by-step learning paths per role, such as backend, DevOps and cybersecurity.' },
      { label: 'Pro Git', url: 'https://git-scm.com/book/en/v2', description: 'The free official book about Git. The first three chapters cover daily work.' },
      { label: 'GitHub Skills', url: 'https://skills.github.com', description: 'Short hands-on courses for GitHub, pull requests and GitHub Actions.' },
      { label: 'Exercism', url: 'https://exercism.org', description: 'Exercises in many programming languages, with optional feedback from mentors.' },
      { label: 'Kaggle Learn', url: 'https://www.kaggle.com/learn', description: 'Short courses on Python, SQL, pandas and machine learning.', niches: ['data-analysis', 'data-science', 'ai-ml'] },
      { label: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/training/', description: 'Free training for Azure, cloud basics and Microsoft tools.', niches: ['cloud-devops', 'networking', 'it-support'] },
      { label: 'OWASP Top Ten', url: 'https://owasp.org/www-project-top-ten/', description: 'The best-known list of the most common security risks in web applications.', niches: ['cybersecurity', 'backend', 'fullstack'] },
      { label: 'TryHackMe', url: 'https://tryhackme.com', description: 'Hands-on cybersecurity exercises in the browser, from beginner level.', niches: ['cybersecurity'] },
      { label: 'Laws of UX', url: 'https://lawsofux.com', description: 'Short explanations of the principles behind good interface design.', niches: ['ux-design', 'frontend'] },
    ],
    guides: [
      {
        id: 'prepare-software-internship',
        title: 'Prepare for a software internship',
        intro: 'What to do in the weeks before you start, so day one is about the work and not about setting up.',
        steps: [
          { title: 'Ask for the stack', text: 'Ask your company which languages, frameworks, databases and tools the team uses. Write the list down and go through it with your mentor.' },
          { title: 'Set up your laptop', text: 'Install the editor, Git, the language runtime and any database the team uses. Make a small test project to check everything works.' },
          { title: 'Refresh Git', text: 'Practise making a branch, committing, opening a pull request and solving a merge conflict. GitHub Skills has short courses for this.' },
          { title: 'Build a tiny version', text: 'Build something small with the same stack, for example a to-do app with an API and a database. Your mentor can review it.' },
          { title: 'Practise reading code', text: 'Pick an open source project in the same language and try to explain how one feature works. This is most of your first weeks.' },
          { title: 'Prepare your questions', text: 'Make a list for your first day: how work is planned, how code gets reviewed, who to ask for help, and how you deploy.' },
        ],
      },
      {
        id: 'first-week-it-team',
        title: 'Your first week in an IT team',
        intro: 'The first week is mostly about understanding how the team works. That is normal.',
        steps: [
          { title: 'Get access early', text: 'Ask for your accounts, repositories and tools on day one. Waiting for access is the most common way to lose time.' },
          { title: 'Run the project locally', text: 'Follow the README to get the project running. If a step is missing, write it down: fixing the README is a good first contribution.' },
          { title: 'Join the rituals', text: 'Go to stand-ups and planning, and listen to how tasks are described. Ask what "done" means in this team.' },
          { title: 'Pick a small first task', text: 'Ask for a small bug or improvement. A small change that gets merged teaches you the whole process.' },
          { title: 'Reflect with your mentor', text: 'At the end of the week, go through what was unclear with your mentor and plan what to learn next.' },
        ],
      },
    ],
  },

  healthcare: {
    id: 'healthcare',
    label: 'Healthcare',
    tagline: 'Care, clinical work and the organisation around it',
    intro: 'In a healthcare internship you work with people who depend on you, in teams with strict routines, protocols and privacy rules. Knowing how the work is organised helps you start calmly and safely.',
    niches: [
      { id: 'nursing', label: 'Nursing', description: 'Care in hospitals, home care and clinics.' },
      { id: 'elderly-care', label: 'Elderly care', description: 'Care homes, home care and day care for older people.' },
      { id: 'disability-care', label: 'Disability care', description: 'Support for people with a physical or intellectual disability.' },
      { id: 'mental-health', label: 'Mental health', description: 'Mental health care, youth care and addiction care.' },
      { id: 'pharmacy', label: 'Pharmacy', description: 'Pharmacies and medication: advice, preparation and checks.' },
      { id: 'lab-diagnostics', label: 'Lab and diagnostics', description: 'Laboratory work and tests in hospitals and research.' },
      { id: 'medical-imaging', label: 'Medical imaging', description: 'X-ray, CT, MRI and ultrasound.' },
      { id: 'physiotherapy', label: 'Physiotherapy', description: 'Movement, rehabilitation and exercise therapy.' },
      { id: 'nutrition-dietetics', label: 'Nutrition and dietetics', description: 'Diet advice and nutrition in care and prevention.' },
      { id: 'healthcare-management', label: 'Healthcare management', description: 'Planning, quality, policy and finance in care organisations.' },
      { id: 'health-tech', label: 'Health tech', description: 'Software, devices and data in healthcare.' },
    ],
    internshipTips: [
      'Ask which protocols and work instructions you should read before you start, and read them.',
      'Find out what you are and aren’t allowed to do as an intern. When in doubt, ask before you act.',
      'Learn the hand-over routine (the "overdracht"). Listening well at hand-over prevents most mistakes.',
      'Treat everything about clients and patients as confidential, also outside work and on social media.',
      'Ask how reporting works: the client file, incident reports and who you report to.',
      'Plan time to process what you see. Talk about difficult moments with your supervisor or mentor.',
    ],
    learningTips: [
      'Practise explaining a condition or treatment in plain words. Thuisarts.nl shows how that is done.',
      'Learn the common medical terms and abbreviations used at your internship place.',
      'Practise your communication: introducing yourself, asking open questions and checking that you were understood.',
      'Keep a reflection log. Most care programmes ask for one, and it helps you see your own growth.',
    ],
    resources: [
      { label: 'Thuisarts.nl', url: 'https://www.thuisarts.nl', description: 'Patient information from Dutch GPs, in plain Dutch. Good to learn how to explain things simply.' },
      { label: 'V&VN', url: 'https://www.venvn.nl', description: 'The Dutch professional association for nurses and carers: news, guidelines and student information.', niches: ['nursing', 'elderly-care', 'disability-care'] },
      { label: 'BIG-register', url: 'https://www.bigregister.nl', description: 'Explains which care professions are registered in the Netherlands and what that means.' },
      { label: 'Vilans', url: 'https://www.vilans.nl', description: 'Dutch knowledge centre for long-term care, with practical tools and examples.', niches: ['elderly-care', 'disability-care'] },
      { label: 'GGZ Standaarden', url: 'https://www.ggzstandaarden.nl', description: 'The care standards for Dutch mental health care.', niches: ['mental-health'] },
      { label: 'Farmacotherapeutisch Kompas', url: 'https://www.farmacotherapeutischkompas.nl', description: 'The Dutch reference for medicines: use, dosage and side effects.', niches: ['pharmacy', 'nursing'] },
      { label: 'KNMP', url: 'https://www.knmp.nl', description: 'The Dutch association for pharmacists, with information about the profession.', niches: ['pharmacy'] },
      { label: 'KNGF', url: 'https://www.kngf.nl', description: 'The Dutch association for physiotherapists.', niches: ['physiotherapy'] },
      { label: 'Voedingscentrum', url: 'https://www.voedingscentrum.nl', description: 'Independent Dutch information about food and healthy eating.', niches: ['nutrition-dietetics'] },
      { label: 'Khan Academy: health and medicine', url: 'https://www.khanacademy.org/science/health-and-medicine', description: 'Free videos on the human body, diseases and treatments, in English.' },
    ],
    guides: [
      {
        id: 'prepare-care-internship',
        title: 'Prepare for a care internship',
        intro: 'What to arrange and learn before you start, so you can focus on the people you care for.',
        steps: [
          { title: 'Check the practical things', text: 'Ask about working hours, shifts, work clothes, where to go on day one and who your supervisor is.' },
          { title: 'Ask what you need', text: 'Some places ask for a certificate of conduct (VOG) or vaccinations. Ask early, because arranging them takes time.' },
          { title: 'Read the protocols', text: 'Ask for the main protocols and work instructions, such as hygiene and medication. Go through them with your mentor.' },
          { title: 'Learn the target group', text: 'Read about the people you will work with: common conditions, needs and how to approach them.' },
          { title: 'Practise conversations', text: 'Practise introducing yourself, asking questions and saying "I don’t know, I’ll check" with your mentor.' },
          { title: 'Set your learning goals', text: 'Write down two or three goals for the first weeks and discuss them with your supervisor on day one.' },
        ],
      },
      {
        id: 'first-week-care',
        title: 'Your first week on a ward or in a care home',
        intro: 'Most of the first week is watching, asking and learning the routine.',
        steps: [
          { title: 'Walk along', text: 'Shadow an experienced colleague. Watch how they start a shift, talk to clients and write reports.' },
          { title: 'Learn the hand-over', text: 'Listen at every hand-over and write down what you don’t understand. Ask about it afterwards.' },
          { title: 'Know your limits', text: 'Make sure you know which tasks you may do on your own, which with supervision, and which not at all.' },
          { title: 'Mind privacy', text: 'Only look in the files you need for your work, and never share client details outside the team.' },
          { title: 'Reflect', text: 'Talk with your mentor about what went well, what was hard and what you want to learn next.' },
        ],
      },
    ],
  },

  engineering: {
    id: 'engineering',
    label: 'Engineering',
    tagline: 'Mechanical, electrical, civil and process engineering',
    intro: 'In an engineering internship you work on real products, machines or buildings, often with safety rules, drawings and standards. Knowing the tools and how projects run makes your first weeks much easier.',
    niches: [
      { id: 'mechanical', label: 'Mechanical', description: 'Machines, products and parts: design, calculation and testing.' },
      { id: 'industrial-design', label: 'Industrial design', description: 'Product design, prototyping and user research for physical products.' },
      { id: 'electrical', label: 'Electrical', description: 'Electrical systems, installations and power.' },
      { id: 'automation-robotics', label: 'Automation and robotics', description: 'PLCs, control systems and robots in production.' },
      { id: 'embedded', label: 'Embedded systems', description: 'Software and electronics in devices, such as microcontrollers.' },
      { id: 'civil', label: 'Civil', description: 'Roads, bridges, water and construction projects.' },
      { id: 'building-services', label: 'Building services', description: 'Heating, ventilation and installations in buildings.' },
      { id: 'process-chemical', label: 'Process and chemical', description: 'Production processes in chemicals, food and pharma.' },
      { id: 'energy-sustainability', label: 'Energy and sustainability', description: 'Renewable energy, energy savings and the energy transition.' },
      { id: 'production-quality', label: 'Production and quality', description: 'Improving production lines, quality control and lean.' },
      { id: 'maintenance-asset', label: 'Maintenance', description: 'Keeping machines and installations running safely.' },
    ],
    internshipTips: [
      'Ask which software the team uses, such as a CAD program or a simulation tool, and do a beginner tutorial before you start.',
      'Find out which safety rules apply on site and what equipment you need. Some sites ask for a safety certificate such as VCA.',
      'Learn to read the company’s technical drawings and documents. Ask a colleague to walk you through one.',
      'Write down every assumption in your calculations. It makes your work easy to check, and checking is normal.',
      'Ask how a project runs from request to delivery, and where your task fits in.',
      'Spend time on the shop floor or the site if you can. Talking to the people who build and maintain things teaches a lot.',
    ],
    learningTips: [
      'Refresh the basics of your field, such as mechanics, electricity or fluid flow, with short exercises.',
      'Make a small project in the CAD or simulation software you will use, from sketch to drawing.',
      'Learn some spreadsheet skills or Python for calculations. Many engineering teams use them every day.',
      'Practise explaining a technical choice to someone without a technical background.',
    ],
    resources: [
      { label: 'MIT OpenCourseWare', url: 'https://ocw.mit.edu', description: 'Free course material from MIT for almost every engineering subject.' },
      { label: 'Khan Academy: physics', url: 'https://www.khanacademy.org/science/physics', description: 'Free videos and exercises to refresh mechanics, electricity and more.' },
      { label: 'Onshape Learning Center', url: 'https://learn.onshape.com', description: 'Free courses for the Onshape CAD program, from beginner level.', niches: ['mechanical', 'industrial-design'] },
      { label: 'Autodesk for education', url: 'https://www.autodesk.com/education/home', description: 'Free student licences for Autodesk software such as Fusion, AutoCAD and Revit.', niches: ['mechanical', 'industrial-design', 'civil', 'building-services'] },
      { label: 'Engineering ToolBox', url: 'https://www.engineeringtoolbox.com', description: 'Tables, formulas and material properties for quick calculations.' },
      { label: 'Arduino documentation', url: 'https://docs.arduino.cc', description: 'Tutorials and reference for Arduino boards: a simple start with electronics and embedded code.', niches: ['embedded', 'electrical', 'automation-robotics'] },
      { label: 'KIVI', url: 'https://www.kivi.nl', description: 'The Royal Netherlands Society of Engineers: events, groups and news per field.' },
      { label: 'NEN', url: 'https://www.nen.nl', description: 'The Dutch standards institute. Ask your company which standards matter for your work.', niches: ['civil', 'building-services', 'electrical'] },
      { label: 'ISSO', url: 'https://www.isso.nl', description: 'Dutch knowledge institute for building services and installations.', niches: ['building-services', 'energy-sustainability'] },
    ],
    guides: [
      {
        id: 'prepare-engineering-internship',
        title: 'Prepare for an engineering internship',
        intro: 'What to do before you start, so you can get to the technical work quickly.',
        steps: [
          { title: 'Ask about the work', text: 'Ask what kind of project you will work on, which software the team uses and what a typical week looks like.' },
          { title: 'Get the software', text: 'Install a student version of the software, or a similar free one, and follow a beginner course.' },
          { title: 'Check safety', text: 'Ask which safety rules and equipment apply, and whether you need a safety course before you start.' },
          { title: 'Refresh the theory', text: 'Pick the two or three theory subjects closest to your project and do some exercises with your mentor.' },
          { title: 'Practise with drawings', text: 'Find an example of a technical drawing or spec in your field and try to explain it to your mentor.' },
          { title: 'Plan your questions', text: 'Make a list for your first day: how projects are planned, who checks your work and where documents are kept.' },
        ],
      },
      {
        id: 'first-week-engineering',
        title: 'Your first week in a technical team',
        intro: 'The first week is about understanding the project and the people around it.',
        steps: [
          { title: 'Meet the people', text: 'Ask who does what: engineers, project leaders, technicians and the people on the floor or site.' },
          { title: 'Learn the project', text: 'Read the project documents and ask someone to explain the goal, the planning and the main risks.' },
          { title: 'Follow the safety rules', text: 'Do the site or workshop introduction and follow it strictly, also when others take shortcuts.' },
          { title: 'Start small', text: 'Ask for a small, clear task, such as checking a calculation or updating a drawing.' },
          { title: 'Reflect with your mentor', text: 'Go through what you learned and what was unclear, and plan the next steps together.' },
        ],
      },
    ],
  },
}

export const nicheLabels: Record<string, string> = Object.fromEntries(
  FOCUS_SECTORS.flatMap((sector) => SECTORS[sector].niches.map((niche) => [niche.id, niche.label])),
)

export function isFocusSector(value: string | null | undefined): value is FocusSector {
  return FOCUS_SECTORS.includes(value as FocusSector)
}
