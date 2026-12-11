const programImages = {
  carpentry: [
    { src: '/images/capentry/capentry_1.jpg', alt: 'Carpentry workshop project', caption: 'Carpentry project' },
    { src: '/images/capentry/capentry_2.jpg', alt: 'Woodworking practice', caption: 'Woodworking practice' },
    { src: '/images/capentry/capentry_3.jpg', alt: 'Finished woodworking project', caption: 'Finished project' },
  ],
  repair: [
    { src: '/images/electronics/electronic_1.jpg', alt: 'Phone and computer repair training', caption: 'Repair training' },
    { src: '/images/electronics/electronic_2.jpg', alt: 'Electronics workshop practice', caption: 'Electronics practice' },
    { src: '/images/electronics/electrronic_3.jpg', alt: 'Electronics repair project', caption: 'Repair project' },
  ],
  sandals: [
    { src: '/images/sandals/made with love.png', alt: 'Handmade sandals', caption: 'Made with love' },
    { src: '/images/sandals/nice course.png', alt: 'Sandal-making course', caption: 'Sandal-making course' },
    { src: '/images/sandals/workshop.png', alt: 'Sandal-making workshop', caption: 'The workshop' },
    { src: '/images/sandals/you can make a pair for yourself and for sale.png', alt: 'A handmade pair of sandals', caption: 'Make a pair for yourself or to sell' },
  ],
};

const pageImages = {
  '/about': [
    { src: '/images/pages/our-story.png', alt: 'Illustration of a book representing the Skills for Hope story', caption: 'Own Your Future. From Workshop To Workplace.' },
  ],
  '/mission': [
    { src: '/images/pages/mission-vision.jpg', alt: 'Illustration of a compass representing mission and vision', caption: 'Our vision is to train more refugees with practical skills.' },
  ],
  '/team': [
    { src: '/images/pages/our-team.png', alt: 'Illustration of a team working together', caption: 'Meet the six Shabani brothers leading our training work.' },
  ],
  '/programs': [
    programImages.carpentry[0],
    programImages.repair[0],
    programImages.sandals[0],
  ],
  '/programs/carpentry': programImages.carpentry,
  '/programs/repair': programImages.repair,
  '/programs/sandal-making': programImages.sandals,
  '/impact': [
    { src: '/images/pages/achievements.png', alt: 'Illustration of an award representing achievements', caption: 'Our achievements in refugee-led vocational training.' },
  ],
  '/success-stories': [
    { src: '/images/pages/success-stories.png', alt: 'Illustration of a conversation representing success stories', caption: 'Trainees who work with us and graduates who started their own workshops.' },
  ],
  '/impact-reports': [
    { src: '/images/pages/impact-reports.webp', alt: 'Illustration of a report with a growing chart', caption: 'A view of our workshop and refugee training activity.' },
  ],
  '/volunteer': [
    { src: '/images/pages/volunteer.png', alt: 'Illustration of helping hands and a heart', caption: 'Join us in supporting refugee learners and our workshops.' },
  ],
  '/partnerships': [
    { src: '/images/pages/partnerships.png', alt: 'Illustration of connected hands representing partnership', caption: 'Partners help us grow training, tools, materials, and workshop space.' },
  ],
  '/donate-tools': [
    { src: '/images/pages/donate-tools.png', alt: 'Illustration of workshop tools', caption: 'Tools and materials help us train more refugees.' },
  ],
  '/contact': [
    { src: '/images/pages/contact.svg', alt: 'Illustration of an envelope for contacting the organization', caption: 'Contact us about training, volunteering, and support.' },
  ],
  '/support': [
    { src: '/images/pages/support.png', alt: 'Illustration of a heart held by supportive hands', caption: 'Together, we can help change lives and support families.' },
  ],
};

const pageBackgrounds = {
  '/about': '/images/pages/our-story.png',
  '/mission': '/images/pages/mission-vision.jpg',
  '/team': '/images/pages/our-team.png',
  '/programs': '/images/capentry/capentry_1.jpg',
  '/programs/carpentry': '/images/capentry/capentry_1.jpg',
  '/programs/repair': '/images/electronics/electronic_1.jpg',
  '/programs/sandal-making': '/images/sandals/made with love.png',
  '/impact': '/images/pages/achievements.png',
  '/success-stories': '/images/pages/success-stories.png',
  '/impact-reports': '/images/pages/Impact-reports Bkg.jpg',
  '/volunteer': '/images/pages/volunteer.png',
  '/partnerships': '/images/pages/partnerships bkg.png',
  '/donate-tools': '/images/pages/donate-tools.png',
  '/contact': '/images/pages/contact.svg',
  '/support': '/images/pages/support bkg.png',
};

const pageGalleryTitles = {
  '/about': 'Our Family’s Journey',
  '/mission': 'Our Purpose and Vision',
  '/team': 'The Shabani Family Trainers',
  '/programs': 'Our Three Training Departments',
  '/programs/carpentry': 'Carpentry and Woodworking Training',
  '/programs/repair': 'Phone and Computer Repair Training',
  '/programs/sandal-making': 'Sandal and Leather Craft Training',
  '/impact': 'Achievements in Refugee Training',
  '/success-stories': 'Trainees Building Their Futures',
  '/impact-reports': 'Our Workshops and Training',
  '/volunteer': 'Helping Refugee Learners',
  '/partnerships': 'Working Together to Train More People',
  '/donate-tools': 'Tools for Practical Training',
  '/contact': 'Contact Skills for Hope',
  '/support': 'Support Refugee Training',
};

export const contentPages = [
  {
    path: '/about',
    title: 'Our Journey',
    description: 'Our family journey from Congo to refugee settlements in Uganda, and how practical skills became our way to raise our siblings and help others.',
    paragraphs: [
      "We're refugees from Congo. Since the death of our father in 2008, our main goal was to work hard to raise our siblings. We were a family of 11 children, so we needed to work hard and learn a lot so that we could earn the basics for our family.",
      'This is how carpentry, phone and computer repair, and leather and other manufacturing craft ideas grew in our family.',
      'Unfortunately, in 2013 we fled from Congo to Uganda’s refugee settlements, especially Kyaka II settlement, because of wars and massacres.',
    ],
  },
  {
    path: '/mission',
    title: 'Purpose & Vision',
    description: 'To train refugees and give them practical skills that can support their future lives, families, businesses, and communities.',
    paragraphs: [
      'Our purpose is to help refugees gain practical knowledge in carpentry, phone and computer repair, sandals, leather crafts, and other manufacturing work.',
      'After reaching Uganda, we started training our siblings because we realized that these skills could help them in their future lives. We continue using the skills we learned to help our family and community.',
      'From 2017, we realized that many young refugees and young women could not continue school because of school fees. We saw the problems this caused, including alcohol abuse, excessive drinking, drug abuse and misuse, and unwanted pregnancies among girls.',
      'Many young people depend on other people to obtain their basic needs and are no longer receiving food support from WFP. That is why we began thinking about helping them too.',
      'Our vision is to train more refugees, give them opportunities to work in our workshops, and help others begin their own businesses.',
    ],
  },
  {
    path: '/team',
    title: 'Our Family Team',
    description: 'A family-led team that works in carpentry, phone and computer repair, sandals, leatherwork, and manufacturing.',
    paragraphs: [
      'Our team began by training our siblings after we reached Uganda, because we saw that practical skills could help them in their future lives.',
      'The Shabani family team includes Bahati Shabani, Aime Shabani, Moise Shabani, Sadiki Shabani, David Shabani, and Jimmy Shabani.',
      'We are working together in one group with three departments: first, carpentry; second, phone and computer repair; and third, sandals and other leather products and other hand manufacturing.',
      'As we have trained many family members, we now have many trainers who can train refugees. We organize hands-on demonstrations and supervised workshop practice in each department.',
    ],
  },
  {
    path: '/programs',
    title: 'Training Programmes & Apply',
    description: 'We train men and women aged 18–50 in practical skills. Explore our programmes and apply directly from this page.',
    paragraphs: [
      'Choose from Carpentry and Woodworking, Phone and Computer Repair, or Sandals and Leather Crafts. Each programme includes hands-on workshop learning.',
      'Men and women aged 18 to 50 can register their interest. Submit the form below, and our team will contact you to discuss availability and training details.',
    ],
  },
  {
    path: '/programs/carpentry',
    title: 'Carpentry & Woodworking',
    description: 'Practical carpentry training for refugees and young people, from basic knowledge to useful workshop and customer projects.',
    paragraphs: [
      'Since 2017, we have trained 35 men and women in carpentry.',
      'Some of them are still working with us, while others have started their own businesses.',
      'Trainees learn through practical work in the workshop, beginning with little knowledge and progressing toward useful carpentry projects.',
    ],
  },
  {
    path: '/programs/repair',
    title: 'Phone & Computer Repair',
    description: 'Phone and computer software and hardware repair training for refugees and young people.',
    paragraphs: [
      'In phone and computer repair, software and hardware, all trainees have been 17 men and women.',
      'Some are still working with us, while others have started their own workshops.',
      'Trainees learn by working carefully through repair problems, with hands-on guidance from experienced trainers.',
    ],
  },
  {
    path: '/programs/sandal-making',
    title: 'Sandals & Leather Crafts',
    description: 'Practical training in sandals, leather crafts, and other hand manufacturing.',
    paragraphs: [
      'We included sandals and other leather crafts and manufacturing in our program when we taught a class of 35 people in 2025.',
      'From that time, we have been training learners from the workshop.',
      'Some learners work with us, and others have started their own workshops.',
    ],
  },
  {
    path: '/impact',
    title: 'Training Achievements',
    description: 'Refugees and family members trained in practical skills since 2017, with some joining our workshops and others beginning businesses.',
    paragraphs: [
      'Since 2017, we have trained refugees without any support up to now, 2027.',
      'In carpentry, we have trained 35 men and women. Some are still working with us, and others have started their own businesses.',
      'In phone and computer repair, software and hardware, our 17 trainees include men and women. Some are still working with us, while others have started their own workshops.',
      'In sandals, leather crafts, and other manufacturing, we included the program in a class of 35 learners in 2025. Some now work with us, while others have started their own workshops.',
      'As many of our family members have been trained, we now have many trainers who can train refugees.',
    ],
  },
  {
    path: '/success-stories',
    title: 'Graduate Stories',
    description: 'Trainees who continued working with us or started their own workshops and businesses.',
    paragraphs: [
      'After training, some of our learners received opportunities to work with us in our workshops.',
      'Others started their own businesses. In carpentry, some of the 35 trainees continue working with us and others have started their own businesses.',
      'In phone and computer repair, some trainees continue working with us and others have started their own workshops.',
      'In sandals and leather manufacturing, some learners work with us and others have started their own workshops.',
    ],
  },
  {
    path: '/impact-reports',
    title: 'Training Records & Recognition',
    description: 'Training records and public organizations that have recognized our workshops and our work.',
    paragraphs: [
      'Since 2017, we have trained 35 people in carpentry, 17 people in phone and computer repair, and trained a class of 35 in sandals and leather manufacturing in 2025.',
      'The work has included men and women, some of whom continue working with us and others who have started their own businesses or workshops.',
      'We share the following links because they are from refugees and organizations that appreciated our work.',
    ],
    externalResources: [
      { label: 'World Vision — An incredible story of resilience among refugees', url: 'https://www.wvi.org/stories/uganda/incredible-story-resilience-among-refugees-how-one-young-man-helping-others-uganda' },
      { label: 'Yaaka — Development of manufacturing industries in East Africa', url: 'https://www.yaaka.cc/unit/development-of-manufacturing-industries-in-east-africa/' },
      { label: 'Kasesegideradio — Samson Kikwaya and youth work', url: 'https://kaseseguideradio.com/samson-kikwaya-has-asked-kse-district-youth-work-hard/' },
      { label: 'Facebook — World Vision story and workshops', url: 'https://share.google/jjNeSIrDeqxkNmY3T4' },
    ],
  },
  {
    path: '/volunteer',
    title: 'Volunteer With Us',
    description: 'Join our hands together and support refugees through carpentry, repair, leather, and manufacturing training.',
    paragraphs: [
      'Teaching students from zero knowledge takes more materials. Beginners waste and destroy materials and also damage tools and machines in the beginning. This is normal.',
      'We take only a few students each year because we do not have enough materials and machines for students and for our customers.',
      'You can support us by volunteering and joining your hand to ours. We enjoy the happiness and beautiful feeling that comes from helping to change the rest of someone’s life or family.',
    ],
  },
  {
    path: '/partnerships',
    title: 'Become a Partner',
    description: 'Join our work and help us train more refugees with more materials, tools, machines, and workshop space.',
    paragraphs: [
      'We have three departments working in one group: carpentry, phone and computer repair, and sandals or leather products and other hand manufacturing.',
      'The more materials and machines we receive, the more refugees we can train. At present, we are still using rented houses for training.',
      'We welcome support from refugees and organizations that appreciate our work. Together, we can do more and share the happiness that comes from helping a fellow human.',
    ],
  },
  {
    path: '/donate-tools',
    title: 'Give Tools & Materials',
    description: 'Support training with tools, machines, and materials so that we can teach more refugees.',
    paragraphs: [
      'Teaching students from zero knowledge needs more materials. Beginners waste and destroy materials and can also damage tools and machines as they learn.',
      'We take only a few students each year because we do not have enough materials and machines for both students and customers.',
      'The more materials and machines we have, the more refugees we can train. We are still using rented houses for training.',
      'You can support us with tools, machines, workshop materials, or in whatever way you choose.',
    ],
  },
  {
    path: '/contact',
    title: 'Contact Us',
    description: 'Ask about training, volunteering, partnerships, donations, or supporting the workshops.',
    paragraphs: [
      'We would be glad to hear from learners, families, volunteers, organizations, and supporters. The website form prepares an email for you with the name, email, subject, and message you enter.',
      'You can contact us by email at 1991morenosantiago@gmail.com or through WhatsApp at +256 789 113 077. Please include the program or department you are interested in so we can direct your message appropriately.',
      'For workshop visits, training applications, donations, or partnerships, it is best to contact us first so we can confirm availability, needs, and the safest way to arrange a meeting.',
    ],
  },
  {
    path: '/support',
    title: 'Support Practical Training',
    description: 'Join your hand to ours and help change the rest of someone’s life or family.',
    paragraphs: [
      'Since 2017, we have trained refugees without any support up to now, 2027. Some trainees work with us, and others start their own businesses.',
      'As now we have trained many of our family members, we have many trainers to train refugees. Our group works through carpentry, phone and computer repair, and sandals or leather manufacturing.',
      'We have done what we could with the little capacity we had to help our fellow refugees. Together, we can do more.',
      'If you want to join your hand to ours, you can support us in whatever way you choose. We share the beautiful feeling and happiness of knowing that at least you have changed the rest of someone’s life or family.',
    ],
  },
].map((page) => ({
  ...page,
  images: pageImages[page.path] || [],
  galleryTitle: pageGalleryTitles[page.path],
  backgroundImage: pageBackgrounds[page.path] || '/images/example-workshop.svg',
}));
