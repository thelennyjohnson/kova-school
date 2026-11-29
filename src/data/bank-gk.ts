import type { Row } from './build';

/**
 * General Knowledge has no learning track. It is used for placement ("Let KOVA choose") and the Millionaire game.
 * Facts are stable ones only: no current office-holders, no figures that change year to year.
 */
const NG = 'Nigeria', GEO = 'Geography', SCI = 'Science', HIS = 'History', CIV = 'Civics';

/** Placement pool: 8 per level, level order 1..5. */
export const GK_PLACEMENT: Row[] = [
  // Level 1
  [NG, 1, 'What is the capital city of Nigeria?', 'Abuja', ['Lagos', 'Kano', 'Ibadan'], 'Abuja is the capital. Lagos is the largest city.'],
  [NG, 1, 'What are the colours of the Nigerian flag?', 'Green and white', ['Red and white', 'Blue and yellow', 'Black and gold'], 'The flag has green, white and green stripes.'],
  [GEO, 1, 'How many continents are there?', '7', ['5', '6', '8'], 'The seven continents are Africa, Antarctica, Asia, Australia, Europe, North America and South America.'],
  [SCI, 1, 'What do plants use to make their food?', 'Sunlight', ['Darkness', 'Plastic', 'Salt'], 'Plants use sunlight, water and carbon dioxide in photosynthesis.'],
  [GEO, 1, 'Which is the largest ocean on Earth?', 'Pacific Ocean', ['Atlantic Ocean', 'Indian Ocean', 'Arctic Ocean'], 'The Pacific covers more area than all the land on Earth.'],
  [SCI, 1, 'Which of these is a fruit?', 'Mango', ['Yam', 'Cassava', 'Garri'], 'A mango is a fruit. Yam and cassava are roots.'],
  [SCI, 1, 'Which planet do we live on?', 'Earth', ['Mars', 'Venus', 'Jupiter'], 'We live on planet Earth.'],
  [CIV, 1, 'Which colour on a traffic light means stop?', 'Red', ['Green', 'Blue', 'White'], 'Red means stop.'],
  // Level 2
  [NG, 2, 'In which year did Nigeria become independent?', '1960', ['1957', '1963', '1966'], 'Nigeria gained independence on 1 October 1960.'],
  [NG, 2, 'How many states does Nigeria have (not counting the FCT)?', '36', ['30', '32', '40'], 'Nigeria has 36 states and the Federal Capital Territory.'],
  [GEO, 2, 'The Sahara is the world’s largest hot', 'desert', ['ocean', 'mountain range', 'river'], 'The Sahara is a huge desert in northern Africa.'],
  [SCI, 2, 'Which gas do humans need to breathe in to live?', 'Oxygen', ['Carbon dioxide', 'Nitrogen', 'Hydrogen'], 'We use oxygen to release energy from food.'],
  [HIS, 2, 'Which Nigerian writer won the Nobel Prize in Literature in 1986?', 'Wole Soyinka', ['Chinua Achebe', 'Ben Okri', 'Chimamanda Adichie'], 'Wole Soyinka was the first African winner of the prize.'],
  [GEO, 2, 'Which is the longest river in Africa?', 'River Nile', ['River Niger', 'River Congo', 'River Zambezi'], 'The Nile is the longest river in Africa.'],
  [SCI, 2, 'How many legs does an insect have?', 'Six', ['Four', 'Eight', 'Ten'], 'Insects have six legs. Spiders have eight.'],
  [CIV, 2, 'In a democracy, leaders are chosen through', 'elections', ['force', 'inheritance only', 'a lottery'], 'Citizens vote in elections.'],
  // Level 3
  [NG, 3, 'Which is the largest city in Nigeria by population?', 'Lagos', ['Abuja', 'Kano', 'Port Harcourt'], 'Lagos is Nigeria’s largest city.'],
  [NG, 3, 'Which river joins the River Niger at Lokoja?', 'River Benue', ['River Ogun', 'River Yobe', 'Cross River'], 'The Niger and Benue meet at Lokoja.'],
  [GEO, 3, 'In which country is Mount Kilimanjaro?', 'Tanzania', ['Kenya', 'Uganda', 'Ethiopia'], 'Kilimanjaro, Africa’s highest mountain, is in Tanzania.'],
  [SCI, 3, 'Which organ pumps blood around the body?', 'Heart', ['Lungs', 'Liver', 'Kidney'], 'The heart is a muscular pump.'],
  [HIS, 3, 'In which year did Nigeria become a republic?', '1963', ['1960', '1966', '1979'], 'Nigeria became a republic on 1 October 1963.'],
  [SCI, 3, 'What is the chemical formula of water?', 'H₂O', ['CO₂', 'O₂', 'NaCl'], 'A water molecule has two hydrogen atoms and one oxygen atom.'],
  [GEO, 3, 'What is the capital city of Ghana?', 'Accra', ['Kumasi', 'Lomé', 'Abidjan'], 'Accra is Ghana’s capital.'],
  [CIV, 3, 'ECOWAS is an organisation of countries in which part of Africa?', 'West Africa', ['East Africa', 'Southern Africa', 'North Africa'], 'ECOWAS is the Economic Community of West African States.'],
  // Level 4
  [NG, 4, 'In which year was Abuja officially made the capital of Nigeria?', '1991', ['1976', '1960', '2003'], 'The seat of government moved from Lagos to Abuja in December 1991.'],
  [GEO, 4, 'Which country has the largest population in Africa?', 'Nigeria', ['Ethiopia', 'Egypt', 'DR Congo'], 'Nigeria is Africa’s most populous country.'],
  [SCI, 4, 'What is the process by which plants lose water through their leaves?', 'Transpiration', ['Photosynthesis', 'Respiration', 'Germination'], 'Water vapour escapes through tiny pores in the leaves.'],
  [HIS, 4, 'Who was Nigeria’s first Prime Minister?', 'Abubakar Tafawa Balewa', ['Nnamdi Azikiwe', 'Obafemi Awolowo', 'Ahmadu Bello'], 'Balewa led the government from 1960 to 1966.'],
  [SCI, 4, 'Which is the hardest natural substance?', 'Diamond', ['Gold', 'Iron', 'Quartz'], 'Diamond is the hardest natural material.'],
  [GEO, 4, 'Which of these countries shares a border with Nigeria?', 'Benin', ['Ghana', 'Togo', 'Mali'], 'Nigeria borders Benin, Niger, Chad and Cameroon.'],
  [CIV, 4, 'In Nigeria, which arm of government interprets the law?', 'The judiciary', ['The legislature', 'The executive', 'The civil service'], 'Courts make up the judiciary.'],
  [HIS, 4, 'Who led the amalgamation of Northern and Southern Nigeria in 1914?', 'Frederick Lugard', ['Mungo Park', 'Herbert Macaulay', 'Nnamdi Azikiwe'], 'Lord Lugard was the colonial governor who joined the two protectorates.'],
  // Level 5
  [SCI, 5, 'Which gas makes up most of the Earth’s atmosphere?', 'Nitrogen', ['Oxygen', 'Carbon dioxide', 'Argon'], 'About 78% of the air is nitrogen.'],
  [GEO, 5, 'The Strait of Gibraltar separates Europe from', 'Africa', ['Asia', 'Australia', 'South America'], 'It lies between Spain and Morocco.'],
  [HIS, 5, 'The Berlin Conference of 1884–85 is linked to', 'the partition of Africa', ['the end of World War I', 'the independence of Ghana', 'the founding of ECOWAS'], 'European powers agreed rules for dividing African territory.'],
  [CIV, 5, 'The main headquarters of the United Nations is in which city?', 'New York', ['Geneva', 'Paris', 'London'], 'The UN headquarters is in New York City.'],
  [SCI, 5, 'Which vitamin does sunlight help the body make?', 'Vitamin D', ['Vitamin C', 'Vitamin A', 'Vitamin K'], 'Skin makes vitamin D when exposed to sunlight.'],
  [NG, 5, 'Which is the highest mountain in Nigeria?', 'Chappal Waddi', ['Zuma Rock', 'Olumo Rock', 'Obudu Plateau'], 'Chappal Waddi, in Taraba State, is Nigeria’s highest point.'],
  [HIS, 5, 'Mansa Musa, famous for his pilgrimage to Mecca in 1324, ruled which empire?', 'Mali Empire', ['Songhai Empire', 'Benin Kingdom', 'Oyo Empire'], 'Mansa Musa’s wealth became legendary.'],
  [GEO, 5, 'Which line of latitude lies at 0°?', 'The Equator', ['Tropic of Cancer', 'Prime Meridian', 'Arctic Circle'], 'The Equator is 0° latitude. The Prime Meridian is 0° longitude.'],
];

/** Millionaire pool: 6 per level, level order 1..5. */
export const GK_GAME: Row[] = [
  // Level 1
  [SCI, 1, 'Which animal is known as the "king of the jungle"?', 'Lion', ['Elephant', 'Leopard', 'Giraffe'], 'The lion is called the king of the jungle.'],
  [SCI, 1, 'How many days are there in a leap year?', '366', ['365', '364', '360'], 'A leap year has one extra day, 29 February.'],
  [SCI, 1, 'Which colour do you get by mixing blue and yellow paint?', 'Green', ['Purple', 'Orange', 'Brown'], 'Blue and yellow make green.'],
  [SCI, 1, 'Which is the largest land animal?', 'Elephant', ['Giraffe', 'Lion', 'Hippopotamus'], 'The African elephant is the largest land animal.'],
  [SCI, 1, 'How many hours are there in one day?', '24', ['12', '36', '48'], 'A day has 24 hours.'],
  [SCI, 1, 'Which part of the body do we use to see?', 'Eyes', ['Ears', 'Nose', 'Hands'], 'We see with our eyes.'],
  // Level 2
  [GEO, 2, 'Which is the smallest continent by land area?', 'Australia (Oceania)', ['Europe', 'Antarctica', 'South America'], 'Australia is the smallest continent.'],
  ['Arts', 2, 'Which instrument has black and white keys?', 'Piano', ['Drum', 'Flute', 'Guitar'], 'A piano has black and white keys.'],
  [GEO, 2, 'What is the capital city of Kenya?', 'Nairobi', ['Mombasa', 'Kampala', 'Dodoma'], 'Nairobi is Kenya’s capital.'],
  [NG, 2, 'What is the currency of Nigeria?', 'Naira', ['Cedi', 'Rand', 'Shilling'], 'Nigeria uses the naira.'],
  [SCI, 2, 'Which animal gives us wool?', 'Sheep', ['Cow', 'Dog', 'Chicken'], 'Wool comes from sheep.'],
  [SCI, 2, 'Which planet is closest to the Sun?', 'Mercury', ['Venus', 'Earth', 'Mars'], 'Mercury is the closest planet to the Sun.'],
  // Level 3
  [GEO, 3, 'What is the capital city of Egypt?', 'Cairo', ['Alexandria', 'Luxor', 'Giza'], 'Cairo is Egypt’s capital.'],
  ['Arts', 3, 'Who wrote the novel "Things Fall Apart"?', 'Chinua Achebe', ['Wole Soyinka', 'Ben Okri', 'Buchi Emecheta'], 'Chinua Achebe published it in 1958.'],
  [SCI, 3, 'Which element has the chemical symbol Au?', 'Gold', ['Silver', 'Aluminium', 'Argon'], 'Au comes from the Latin word aurum.'],
  ['Sport', 3, 'How many players from one team are on the pitch in a football match?', '11', ['9', '10', '12'], 'Each team plays with 11 players.'],
  [GEO, 3, 'In which country is Cape Town?', 'South Africa', ['Namibia', 'Kenya', 'Botswana'], 'Cape Town is a major city in South Africa.'],
  [SCI, 3, 'Which is the largest organ of the human body?', 'Skin', ['Liver', 'Heart', 'Brain'], 'The skin covers the whole body.'],
  // Level 4
  [GEO, 4, 'Which is the largest country in the world by area?', 'Russia', ['Canada', 'China', 'United States'], 'Russia is the largest country by area.'],
  [HIS, 4, 'Who was Nigeria’s first President?', 'Nnamdi Azikiwe', ['Abubakar Tafawa Balewa', 'Olusegun Obasanjo', 'Yakubu Gowon'], 'Azikiwe became President when Nigeria became a republic in 1963.'],
  [SCI, 4, 'Which planet is known as the "Red Planet"?', 'Mars', ['Venus', 'Jupiter', 'Mercury'], 'Iron oxide in its soil gives Mars a red colour.'],
  [NG, 4, 'Which ocean lies to the south of Nigeria?', 'Atlantic Ocean', ['Indian Ocean', 'Pacific Ocean', 'Arctic Ocean'], 'Nigeria’s coast is on the Gulf of Guinea, part of the Atlantic.'],
  [GEO, 4, 'The Great Wall is found in which country?', 'China', ['India', 'Japan', 'Mongolia'], 'The Great Wall of China stretches across northern China.'],
  [SCI, 4, 'Which is the longest bone in the human body?', 'Femur', ['Humerus', 'Tibia', 'Rib'], 'The femur is the thigh bone.'],
  // Level 5
  [HIS, 5, 'In which year did World War II end?', '1945', ['1939', '1918', '1950'], 'The war ended in 1945.'],
  [SCI, 5, 'Who developed the theory of relativity?', 'Albert Einstein', ['Isaac Newton', 'Galileo Galilei', 'Marie Curie'], 'Einstein published relativity in the early 1900s.'],
  [GEO, 5, 'What is the currency of Japan?', 'Yen', ['Won', 'Yuan', 'Ringgit'], 'Japan uses the yen.'],
  [HIS, 5, 'Which African country defeated Italy at the Battle of Adwa in 1896?', 'Ethiopia', ['Ghana', 'Nigeria', 'Kenya'], 'Ethiopia’s victory helped it keep its independence.'],
  [SCI, 5, 'What is the chemical symbol for sodium?', 'Na', ['So', 'S', 'Sd'], 'Na comes from the Latin word natrium.'],
  [GEO, 5, 'Which is the deepest known ocean trench?', 'Mariana Trench', ['Java Trench', 'Puerto Rico Trench', 'Tonga Trench'], 'The Mariana Trench in the Pacific is the deepest.'],
];
