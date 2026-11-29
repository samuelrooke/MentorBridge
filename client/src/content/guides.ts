// The platform walkthrough per role and the mentor guide. Plain advice, no numbers or promises.
import type { Role } from '../lib/supabase'

export type TourStep = { title: string; text: string; link?: { to: string; label: string } }

export const TOURS: Record<Exclude<Role, 'admin'>, TourStep[]> = {
  student: [
    { title: 'Welcome to MentorBridge', text: 'Here you find a mentor from your field who helps you get ready for your internship. This short tour shows where everything is.' },
    { title: 'Fill in your profile', text: 'Choose your sector, your niche and what you want to learn. The better your answers, the better your mentor suggestions.', link: { to: '/profile', label: 'Open your profile' } },
    { title: 'Choose your mentor', text: 'On Matching you see the mentors who fit you best, with the reasons. Pick one and they get your request.', link: { to: '/matching', label: 'Go to Matching' } },
    { title: 'Plan sessions', text: 'Once your mentor accepts, plan sessions in Schedule. After each session you can both leave a short review.', link: { to: '/schedule', label: 'Open Schedule' } },
    { title: 'Message your mentor', text: 'Send messages and pictures in Messages. You can report a message if something isn’t right.', link: { to: '/messages', label: 'Open Messages' } },
    { title: 'Learn about your sector', text: 'Learn has tips, learning links and step-by-step guides for ICT, healthcare and engineering.', link: { to: '/learn', label: 'Open Learn' } },
  ],
  mentor: [
    { title: 'Welcome, mentor', text: 'You help a student get ready for their internship, in a few hours a month next to your job. This tour shows where everything is.' },
    { title: 'Fill in your profile', text: 'Choose your sector, your niches, what you can help with and how many students you want at the same time.', link: { to: '/profile', label: 'Open your profile' } },
    { title: 'Answer requests', text: 'Students who fit you can send you a request. You see why they were matched with you, and you accept or decline on Matching.', link: { to: '/matching', label: 'Go to Matching' } },
    { title: 'Plan and review sessions', text: 'Plan sessions in Schedule and leave a short review after each one, so the team knows how it’s going.', link: { to: '/schedule', label: 'Open Schedule' } },
    { title: 'Find internship leads', text: 'Internships shows recent internships in your sector and area, to share with your student.', link: { to: '/internships', label: 'Open Internships' } },
    { title: 'Read the mentor guide', text: 'The mentor guide explains how to run a good first session, make a plan and give feedback.', link: { to: '/learn/guides', label: 'Open the mentor guide' } },
  ],
  company: [
    { title: 'Welcome to MentorBridge', text: 'Here you follow how your interns are prepared by their mentor. This tour shows where everything is.' },
    { title: 'Your company profile', text: 'Describe the internship: what you expect, which tools the intern uses and their first tasks. Mentors use this to prepare the intern.', link: { to: '/profile', label: 'Open your profile' } },
    { title: 'Your interns', text: 'Your dashboard shows the interns who chose to share their progress with you: sessions and plan steps, never their messages.', link: { to: '/dashboard', label: 'Open your dashboard' } },
    { title: 'Learn about the sectors', text: 'Learn shows what mentors work on with students in ICT, healthcare and engineering.', link: { to: '/learn', label: 'Open Learn' } },
  ],
}

export type GuideSection = { title: string; points: string[] }

export const MENTOR_GUIDE: GuideSection[] = [
  {
    title: 'Before the first session',
    points: [
      'Read the student’s profile: their sector, niche, learning goals and when their internship starts.',
      'Send a short message to introduce yourself and propose a time for the first session.',
      'If the student already has a placement, ask them to bring what they know about the company and the role.',
    ],
  },
  {
    title: 'The first session',
    points: [
      'Get to know each other: your work, their study, and what they expect from the internship.',
      'Agree on how often you meet, how long, and how you keep in touch between sessions.',
      'Choose two or three goals together. Make them concrete, for example "set up the team’s tools" or "practise a hand-over".',
      'End with one small task for the student before the next session.',
    ],
  },
  {
    title: 'Making a preparation plan',
    points: [
      'Split the goals into small steps in the plan, each with a due date if that helps.',
      'Mix soft skills (how a workplace works, communication) with hard skills (the tools and basics of the job).',
      'Use the tips and guides under Learn for your sector as a starting point.',
      'Check the plan every few sessions and change it when the student’s situation changes.',
    ],
  },
  {
    title: 'Giving feedback',
    points: [
      'Be specific: say what you saw and what the effect was, then what could work better.',
      'Start with what went well. Students learn more when they know what to keep doing.',
      'Ask the student to reflect first: "What went well? What would you do differently?"',
      'Share your own mistakes from the start of your career. It makes it easier for the student to be honest.',
    ],
  },
  {
    title: 'Boundaries and safety',
    points: [
      'You are an extra source of guidance, not the student’s supervisor. Their internship place makes the decisions.',
      'Keep contact on MentorBridge, so the team can help if something goes wrong.',
      'Don’t share confidential information from your own work, and don’t ask the student for theirs.',
      'If something worries you, or a message isn’t right, report it in Messages. The team reads every report.',
    ],
  },
  {
    title: 'After each session',
    points: [
      'Leave a short review in Schedule. It takes a minute and helps the team improve matching.',
      'Plan the next session before you forget, or agree when you will.',
      'If you can’t continue as a mentor, tell the student and the team in time.',
    ],
  },
]
