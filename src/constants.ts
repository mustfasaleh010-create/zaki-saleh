import { Zikr, AqeedahLesson } from './types';

export const MORNING_AZKAR: Zikr[] = [
  { id: 'm1', text: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ', count: 1, category: 'morning' },
  { id: 'm2', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, category: 'morning' },
  { id: 'm3', text: 'اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ النُّشُورُ', count: 1, category: 'morning' },
];

export const EVENING_AZKAR: Zikr[] = [
  { id: 'e1', text: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لاَ إِلَهَ إلاَّ اللَّهُ وَحْدَهُ لاَ شَرِيكَ لَهُ', count: 1, category: 'evening' },
  { id: 'e2', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', count: 100, category: 'evening' },
  { id: 'e3', text: 'اللَّهُمَّ بِكَ أَمْسَيْنَا، وَبِكَ أَصْبَحْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ وَإِلَيْكَ الْمَصِيرُ', count: 1, category: 'evening' },
];

export const AQEEDAH_LESSONS: AqeedahLesson[] = [
  {
    id: 'l1',
    title: 'من هو الله؟',
    level: 1,
    content: 'الله هو الخالق الرازق، الذي خلقنا ورزقنا وأسبغ علينا نعمه ظاهرة وباطنة.',
    practicalApplication: 'قل "الحمد لله" على كل نعمة تراها اليوم.',
    category: 'معرفة الله'
  },
  {
    id: 'l2',
    title: 'الله يراك دائمًا',
    level: 1,
    content: 'الله يعلم كل شيء حتى نيتك وأفكارك التي لا تبوح بها لأحد.',
    practicalApplication: 'حاول اليوم أن لا تفعل شيئًا إلا وأنت تتذكر أن الله يراك.',
    category: 'معرفة الله'
  },
  {
    id: 'l3',
    title: 'لماذا نعبد الله؟',
    level: 1,
    content: 'نعبده لأنه ربنا وخالقنا والمستحق وحده للعبادة والثناء.',
    practicalApplication: 'استحضر النية في صلاتك القادمة أنها لله وحده.',
    category: 'معرفة الله'
  },
  {
    id: 'l4',
    title: 'لا شريك له',
    level: 2,
    content: 'التوحيد هو إفراد الله بالعبادة، لا ندعو غيره ولا نرجو إلا هو.',
    practicalApplication: 'ادعُ الله وحده بكل ما تحتاجه اليوم.',
    category: 'التوحيد'
  }
];

export const THEMES = {
  dark: 'bg-[#1B4332] text-white',
  light: 'bg-[#FDFCFA] text-[#1B4332]',
  paper: 'bg-[#F5F2ED] text-[#1B4332]',
  amoled: 'bg-black text-white'
};
