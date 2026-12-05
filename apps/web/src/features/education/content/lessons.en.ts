import type { LessonContent } from './types'

export const lessons: LessonContent = {
  'strong-accounts': {
    title: 'Keep your accounts safe',
    summary: 'Small steps make it much harder for someone to take over your account.',
    cards: [
      'Use a long password made of several words. Use a different one for every account.',
      'Turn on two-step login. Even if someone learns your password, they still need a code sent to you.',
      'Never share a code you receive by text or in an app, even with someone who sounds official.',
      'Check which devices are logged in, and log out the ones you do not know.',
    ],
    quiz: [
      {
        question: 'Which password is the strongest?',
        options: ['Selam1234', 'river lamp orange seven', 'my birthday'],
        why: 'Several unrelated words make a long password that is hard to guess.',
      },
      {
        question: 'Someone asks you to read out the code you just received. What do you do?',
        options: [
          'Read it out, they say they are from the bank',
          'Do not share it',
          'Share it if they say it is urgent',
        ],
        why: 'Codes are only for you. Real organisations never ask for them.',
      },
      {
        question: 'What does two-step login add?',
        options: [
          'A second code besides your password',
          'A second password you must remember',
          'Nothing important',
        ],
        why: 'The second code goes only to you, so a stolen password alone is not enough.',
      },
    ],
    todo: [
      'Turn on two-step login on your main accounts.',
      'Change any password you use in more than one place.',
      'Log out of devices you do not know.',
    ],
  },
  'private-profile': {
    title: 'Share less, stay safer',
    summary: 'What is public can be copied, so choose what you show.',
    cards: [
      'Set your profile photo, friends list and posts to Friends or Only me where you can.',
      'Hide your phone number, and avoid posting your address, workplace or daily routine.',
      'Photos can be saved and shared by others. Think before sending private images to anyone.',
      'Review who can message and tag you, and block accounts you do not know.',
    ],
    quiz: [
      {
        question: 'Who can see a public post?',
        options: ['Only your friends', 'Anyone, and they can copy it', 'Only people you know'],
        why: 'Public means anyone, and anything public can be saved.',
      },
      {
        question: 'Which is the safest thing to post?',
        options: [
          'Your home address',
          'Where you will be tonight',
          'A photo that shows no place or details',
        ],
        why: 'Details about where you are or live can be used to find you.',
      },
      {
        question: 'A stranger sends you a friend request. What first?',
        options: [
          'Accept it',
          'Look at the profile and decline if unsure',
          'Send them your number',
        ],
        why: 'If you are not sure, declining costs nothing.',
      },
    ],
    todo: [
      'Check your privacy settings.',
      'Remove your phone number from public view.',
      'Decline requests from people you do not know.',
    ],
  },
  'spot-abuse': {
    title: 'Recognising online abuse',
    summary: 'Abuse online is real, and it is never your fault.',
    cards: [
      'Insults, threats and repeated unwanted messages are abuse, even from someone you know.',
      'Blackmail is when someone demands money or favours and threatens to share private images or information.',
      'Fake accounts that use your name or photos, and people who keep following you online, are also abuse.',
      'You do not have to answer. You can block, keep evidence and ask for help.',
    ],
    quiz: [
      {
        question: 'Someone keeps messaging after you said stop. This is…',
        options: ['Normal', 'Unwanted contact', 'Your fault'],
        why: 'Contact that continues after you say no is unwanted, and it can be abuse.',
      },
      {
        question: 'Which one is blackmail?',
        options: [
          'A friend jokes with you',
          '“Send money or I will post your photos”',
          'A news article',
        ],
        why: 'Demanding something and threatening to share private things is blackmail.',
      },
      {
        question: 'Whose fault is abuse?',
        options: ['Yours', 'The person who does it', 'Nobody’s'],
        why: 'The person who abuses is responsible, never the person who receives it.',
      },
    ],
    todo: [
      'Do not reply to threats.',
      'Block the account after saving evidence.',
      'Tell someone you trust.',
    ],
  },
  'fake-jobs': {
    title: 'Fake job offers',
    summary: 'Scammers use job offers to take money and personal details.',
    cards: [
      'Warning signs: you did not apply, the pay is very high, they ask for a fee, or they want to move to a private chat.',
      'A real employer does not ask you to pay to get a job, or to send ID photos before an interview.',
      'Check the company on its official page. Search its name together with the word “scam”.',
      'Never go alone to meet someone you only know online. Tell someone where you are going.',
    ],
    quiz: [
      {
        question: 'A job offer asks you to pay a registration fee. This is…',
        options: ['Normal', 'A common sign of a scam', 'Required by law'],
        why: 'Real employers do not charge you to hire you.',
      },
      {
        question: 'Before replying to an offer you should…',
        options: ['Send your ID', 'Check the company on its official page', 'Pay to hold the job'],
        why: 'Checking first is the fastest way to spot a fake.',
      },
      {
        question: 'Meeting an online employer for the first time, you should…',
        options: ['Go alone at night', 'Tell someone and meet in a public place', 'Tell nobody'],
        why: 'Someone knowing where you are keeps you safer.',
      },
    ],
    todo: [
      'Never pay to get a job.',
      'Do not send ID photos early.',
      'Report the offer to the platform.',
    ],
  },
  'fake-prizes': {
    title: 'Fake loans and prizes',
    summary: 'You cannot win a prize you did not enter.',
    cards: [
      'Messages saying you won money, airtime or a loan are almost always scams.',
      'They ask for a small fee, a code or your password to “release” the prize. Real prizes never cost money.',
      'Fake links copy real company pages. Check the address before you type anything.',
      'If you already sent money or a code, tell your bank or mobile money provider at once.',
    ],
    quiz: [
      {
        question: 'You are told you won a prize you never entered. It is most likely…',
        options: ['Real', 'A scam', 'Just luck'],
        why: 'You cannot win a contest you did not enter.',
      },
      {
        question: 'They ask for a fee to release the prize. You…',
        options: ['Pay it', 'Stop and do not pay', 'Pay half'],
        why: 'A real prize never needs a payment first.',
      },
      {
        question: 'You sent a code by mistake. What is the first step?',
        options: ['Wait and see', 'Contact your provider at once', 'Delete the chat'],
        why: 'Quick action can sometimes stop the loss.',
      },
    ],
    todo: [
      'Do not click the link.',
      'Never share codes or passwords.',
      'Tell your provider if you sent anything.',
    ],
  },
  'romance-scams': {
    title: 'Romance scams',
    summary: 'Some people build trust online only to ask for money.',
    cards: [
      'They say loving words very fast, but always have a reason they cannot meet or video call.',
      'Then comes a problem: an emergency, a ticket, a customs fee. They ask you to send money.',
      'They may ask for private photos, then use them to threaten you.',
      'Slow down. Ask for a video call. Never send money or private images to someone you have not met.',
    ],
    quiz: [
      {
        question: 'A new online friend asks you for money for an emergency. You…',
        options: ['Send it', 'Do not send money, it may be a scam', 'Send half'],
        why: 'Money requests from someone you have not met are a classic scam.',
      },
      {
        question: 'They refuse every video call. This is…',
        options: ['Normal', 'A warning sign', 'Proof they are real'],
        why: 'Fake profiles avoid showing their real face.',
      },
      {
        question: 'They ask for private photos. You…',
        options: ['Send them', 'Say no, they can be used against you', 'Send just one'],
        why: 'Private images can be used to threaten you later.',
      },
    ],
    todo: [
      'Do not send money to someone you have not met.',
      'Never send private images.',
      'Tell a friend what is happening.',
    ],
  },
  sextortion: {
    title: 'Sextortion: what to do',
    summary:
      'If someone threatens to share your private images, it is a crime, and it is not your fault.',
    cards: [
      'Sextortion is when someone demands money, more images or favours, and threatens to share private pictures.',
      'Do not pay and do not send more. Paying usually leads to more demands.',
      'Keep everything: messages, usernames, payment requests. Do not delete the chat. Take screenshots.',
      'Stop answering, block after saving evidence, report to the platform, and get support. You are not alone.',
    ],
    quiz: [
      {
        question: 'Someone threatens to share your images unless you pay. You…',
        options: ['Pay quickly', 'Do not pay, keep evidence and get help', 'Delete everything'],
        why: 'Paying rarely ends it, and evidence helps stop them.',
      },
      {
        question: 'Whose fault is it?',
        options: ['Yours, for sending the image', 'The person who threatens you', 'Both of you'],
        why: 'Threatening and blackmailing is the crime. It is the other person’s fault.',
      },
      {
        question: 'Before blocking them, you should…',
        options: ['Delete the chat', 'Save screenshots and their account names', 'Warn them first'],
        why: 'Once the account is blocked, the evidence can be hard to get.',
      },
    ],
    todo: [
      'Do not pay or send more.',
      'Save screenshots and account names.',
      'Contact a support service or the helpline.',
    ],
  },
  'save-evidence': {
    title: 'Keeping evidence',
    summary: 'Good evidence helps platforms, police and lawyers act.',
    cards: [
      'Take screenshots that show the message, the account name and the date and time.',
      'Do not delete the chat or the account. Deleted messages are hard to prove.',
      'Save links to profiles and posts. Write down what happened, in order, with dates.',
      'Keep copies somewhere private, such as the GASHA vault. A report helps you organise them.',
    ],
    quiz: [
      {
        question: 'You receive a threat. What first?',
        options: ['Delete it', 'Screenshot it with the account name and date', 'Reply angrily'],
        why: 'A screenshot with the details is the strongest first step.',
      },
      {
        question: 'Why keep the link to the account?',
        options: [
          'No reason',
          'It helps others find and act on the account',
          'So you can follow them',
        ],
        why: 'Names can be changed, but a link points to the real account.',
      },
      {
        question: 'Where should you keep your copies?',
        options: ['On a phone others use', 'In a private, protected place', 'Post them online'],
        why: 'Evidence is private. Keep it where only you can open it.',
      },
    ],
    todo: [
      'Screenshot messages with names and dates.',
      'Do not delete the chat.',
      'Write down what happened, in order.',
    ],
  },
  'know-rights': {
    title: 'Know your rights',
    summary: 'A plain summary. Ask a legal aid service for advice about your own case.',
    cards: [
      'Ethiopian law has rules against online threats, blackmail and sharing private images without permission.',
      'You have the right to report to the police and to ask legal aid services for help, often for free.',
      'Platforms have reporting tools for fake accounts and abuse. Using them does not stop you from going to the police.',
      'Laws and procedures change, and every case is different. Confirm the details with a legal adviser.',
    ],
    quiz: [
      {
        question: 'Can you report online threats to the police?',
        options: ['No', 'Yes', 'Only after a year'],
        why: 'You can report them, and a legal aid service can explain how.',
      },
      {
        question: 'Is legal help ever free?',
        options: ['Never', 'Often, ask a legal aid service', 'Only for companies'],
        why: 'Many legal aid services help women for free.',
      },
      {
        question: 'Who can confirm the law for your case?',
        options: ['A friend', 'A legal adviser', 'A stranger online'],
        why: 'Only a legal adviser can say how the law applies to you.',
      },
    ],
    todo: [
      'Keep your evidence.',
      'Ask a legal aid service about your options.',
      'Report to the police if you choose.',
    ],
  },
  'get-help': {
    title: 'Getting help',
    summary: 'Asking for help is a strong step, and you decide what to do.',
    cards: [
      'Call the emergency numbers if you are in danger now.',
      'Legal aid, counselling, shelters and helplines are listed in the Support section.',
      'You can bring a trusted friend. You can say “I only want information” at first.',
      'A GASHA report helps you keep your story and your evidence in one place.',
    ],
    quiz: [
      {
        question: 'You are in danger right now. What first?',
        options: ['Wait', 'Call emergency help', 'Post about it online'],
        why: 'Your safety comes first.',
      },
      {
        question: 'Do you have to decide everything at once?',
        options: ['Yes', 'No, you can go at your own pace', 'Yes, within a day'],
        why: 'You decide what happens, and when.',
      },
      {
        question: 'Where can you find services near you?',
        options: ['The Support section', 'Nowhere', 'Only offline'],
        why: 'The Support section lists services you can call or visit.',
      },
    ],
    todo: [
      'Find a service in the Support section.',
      'Take a trusted friend if you like.',
      'Go at your own pace.',
    ],
  },
  'support-friend': {
    title: 'Supporting a friend',
    summary: 'How you respond can make it easier for her to ask for help.',
    cards: [
      'Listen first. Say “I believe you” and “it is not your fault”.',
      'Do not blame, and do not ask why she sent a photo or trusted someone.',
      'Ask what she wants. Do not report or share for her without her agreement.',
      'Offer practical help: save evidence, go with her, look up services together.',
    ],
    quiz: [
      {
        question: 'A friend tells you she is being blackmailed. You say…',
        options: [
          'Why did you send it?',
          'I believe you, and it is not your fault',
          'Just ignore it',
        ],
        why: 'Being believed, and not blamed, is what she needs most.',
      },
      {
        question: 'Should you share her screenshots with others?',
        options: ['Yes', 'No, not without her agreement', 'Yes, to warn people'],
        why: 'It is her story. Sharing can make things worse.',
      },
      {
        question: 'Good practical help is…',
        options: [
          'Deciding for her',
          'Offering to look up services together',
          'Telling her family',
        ],
        why: 'Helping her choose keeps her in control.',
      },
    ],
    todo: [
      'Listen and believe her.',
      'Ask what she wants.',
      'Offer to help find support together.',
    ],
  },
}
