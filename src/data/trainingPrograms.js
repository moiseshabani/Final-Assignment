export const trainingPrograms = [
  {
    slug: 'carpentry',
    name: 'Carpentry & Woodworking',
    path: '/programs/carpentry',
    description: 'Build practical woodworking skills through supervised workshop projects.',
  },
  {
    slug: 'repair',
    name: 'Phone & Computer Repair',
    path: '/programs/repair',
    description: 'Learn hands-on diagnosis and software or hardware repair.',
  },
  {
    slug: 'sandals',
    name: 'Sandals & Leather Crafts',
    path: '/programs/sandal-making',
    description: 'Practice making sandals and other leather or hand-crafted products.',
  },
];

export function getTrainingProgramForPath(path) {
  return trainingPrograms.find((program) => program.path === path)?.slug || '';
}
