// Phrases courtes que Barza dit dans la langue APPRISE (salut, bulle de l'accueil, défi, saisons).
// Le roumain est la référence ; l'anglais, l'espagnol (d'Espagne, au « tú ») l'allemand (au « du ») et l'italien (au « tu ») les doublent. Une langue sans phrase retombe sur le roumain.
// Chaque phrase garde sa traduction dans la langue de l'interface (catalogue `t()`), sauf si l'interface est
// déjà la langue apprise : montrer la même phrase deux fois n'aiderait pas, voir `pair()`.
import { getTargetLang, getUiLang, type LangCode } from './langs'

export const PHRASE_IDS = [
  'salutMatin', 'salutJour', 'salutSoir',
  'bulleConjugaison', 'bulleGrammaire', 'bulleQuiz', 'bulleFini', 'bulleFlamme', 'bulleRetour', 'bulleEncore', 'bulleDebut',
  'defiEssais',
  'reviseDebut', 'reviseLecon', 'reviseVerbes', 'reviseFin',
  'bravo', 'bine', 'nimicAzi',
  'saisonPrintemps', 'saisonEte', 'saisonAutomne', 'saisonHiver',
  'feteDouble', 'feteAttend', 'feteSalutari', 'fetePoste', 'feteCatre', 'feteAcasa', 'fetePrietenii',
  'journee', 'parfait', 'presqueParfait', 'bienTravaille', 'juste', 'serieAbri', 'flammeReprend', 'themeMaitrise',
  'achete', 'felicitations', 'bonjourNom', 'serieDebut',
] as const
export type PhraseId = (typeof PHRASE_IDS)[number]

const RO: Record<PhraseId, string> = {
  salutMatin: 'Bună dimineața', salutJour: 'Bună ziua', salutSoir: 'Bună seara',
  bulleConjugaison: 'Bine! Conjugare?', bulleGrammaire: 'Bravo! Gramatică?', bulleQuiz: 'Un quiz scurt?', bulleFini: 'Gata pe azi!',
  bulleFlamme: 'Flacăra doarme.', bulleRetour: 'Bine ai revenit!', bulleEncore: 'Hai, încă puțin!', bulleDebut: 'Hai, începem!',
  defiEssais: 'Hai, le prindem pe toate!',
  reviseDebut: 'Să recapitulăm!', reviseLecon: 'Și o lecție!', reviseVerbes: 'Acum, verbele!', reviseFin: 'Foarte bine!',
  bravo: 'Bravo, {nom}!', bine: 'Bine, {nom}!', nimicAzi: 'Nimic azi',
  saisonPrintemps: 'A venit primăvara!', saisonEte: 'Vara e în toi!', saisonAutomne: 'A venit toamna.', saisonHiver: 'Iarna bate la ușă.',
  feteDouble: 'Dublă sărbătoare!', feteAttend: 'Ai primit o felicitare!', feteSalutari: 'Salutări din Moldova!', fetePoste: 'CHIȘINĂU',
  feteCatre: 'Către: {nom}', feteAcasa: 'Acasă', fetePrietenii: 'Prietenii tăi îți urează:',
  journee: 'Ce ai făcut azi?', parfait: 'Perfect!', presqueParfait: 'Aproape perfect!', bienTravaille: 'Bine lucrat!', juste: 'Bine!',
  serieAbri: 'Seria ta e la adăpost', flammeReprend: 'Flacăra arde din nou', themeMaitrise: 'Ai stăpânit tema!',
  achete: 'Cumpărat!', felicitations: 'Felicitări!', bonjourNom: 'Bună ziua, {nom}!', serieDebut: 'Seria începe azi!',
}

const EN: Record<PhraseId, string> = {
  salutMatin: 'Good morning', salutJour: 'Good afternoon', salutSoir: 'Good evening',
  bulleConjugaison: 'Well done! Verbs?', bulleGrammaire: 'Nice! Grammar?', bulleQuiz: 'A quick quiz?', bulleFini: 'That’s it for today!',
  bulleFlamme: 'The fire is resting.', bulleRetour: 'Welcome back!', bulleEncore: 'Come on, a little more!', bulleDebut: 'Let’s begin!',
  defiEssais: 'Come on, let’s catch them all!',
  reviseDebut: 'Let’s review!', reviseLecon: 'And a lesson!', reviseVerbes: 'Now, the verbs!', reviseFin: 'Very good!',
  bravo: 'Great job, {nom}!', bine: 'Good, {nom}!', nimicAzi: 'Nothing today',
  saisonPrintemps: 'Spring has come!', saisonEte: 'Summer is in full swing!', saisonAutomne: 'Autumn has come.', saisonHiver: 'Winter is at the door.',
  feteDouble: 'Double celebration!', feteAttend: 'You’ve got a card!', feteSalutari: 'Greetings from Barza’s pond!', fetePoste: 'LONDON',
  feteCatre: 'To: {nom}', feteAcasa: 'Home', fetePrietenii: 'Your friends wish you:',
  journee: 'What did you do today?', parfait: 'Spot on!', presqueParfait: 'Almost perfect!', bienTravaille: 'Good work!', juste: 'Good!',
  serieAbri: 'Your streak is safe', flammeReprend: 'The flame is burning again', themeMaitrise: 'Topic mastered!',
  achete: 'Paid!', felicitations: 'Congratulations!', bonjourNom: 'Hello, {nom}!', serieDebut: 'Your streak starts today!',
}

const ES: Record<PhraseId, string> = {
  salutMatin: 'Buenos días', salutJour: 'Buenas tardes', salutSoir: 'Buenas noches',
  bulleConjugaison: '¡Bien! ¿Verbos?', bulleGrammaire: '¡Bravo! ¿Gramática?', bulleQuiz: '¿Un quiz rápido?', bulleFini: '¡Por hoy, listo!',
  bulleFlamme: 'La llama duerme.', bulleRetour: '¡Qué bien verte!', bulleEncore: '¡Venga, un poquito más!', bulleDebut: '¡Venga, empezamos!',
  defiEssais: '¡Venga, a por todas!',
  reviseDebut: '¡A repasar!', reviseLecon: '¡Y una lección!', reviseVerbes: '¡Ahora, los verbos!', reviseFin: '¡Muy bien!',
  bravo: '¡Bravo, {nom}!', bine: '¡Bien, {nom}!', nimicAzi: 'Nada hoy',
  saisonPrintemps: '¡Ha llegado la primavera!', saisonEte: '¡El verano está en su apogeo!', saisonAutomne: 'Ha llegado el otoño.', saisonHiver: 'El invierno llama a la puerta.',
  feteDouble: '¡Doble fiesta!', feteAttend: '¡Has recibido una felicitación!', feteSalutari: '¡Saludos desde Moldavia!', fetePoste: 'MADRID',
  feteCatre: 'Para: {nom}', feteAcasa: 'En casa', fetePrietenii: 'Tus amigos te desean:',
  journee: '¿Qué has hecho hoy?', parfait: '¡Perfecto!', presqueParfait: '¡Casi perfecto!', bienTravaille: '¡Buen trabajo!', juste: '¡Bien!',
  serieAbri: 'Tu racha está a salvo', flammeReprend: 'La llama vuelve a arder', themeMaitrise: '¡Tema dominado!',
  achete: '¡Comprado!', felicitations: '¡Felicidades!', bonjourNom: '¡Hola, {nom}!', serieDebut: '¡Tu racha empieza hoy!',
}

const RU: Record<PhraseId, string> = {
  salutMatin: 'Доброе утро', salutJour: 'Добрый день', salutSoir: 'Добрый вечер',
  bulleConjugaison: 'Отлично! Глаголы?', bulleGrammaire: 'Браво! Грамматика?', bulleQuiz: 'Быстрый квиз?', bulleFini: 'На сегодня всё!',
  bulleFlamme: 'Огонёк спит.', bulleRetour: 'С возвращением!', bulleEncore: 'Давай, ещё немного!', bulleDebut: 'Давай начнём!',
  defiEssais: 'Давай, соберём все!',
  reviseDebut: 'Давай повторим!', reviseLecon: 'И ещё урок!', reviseVerbes: 'Теперь глаголы!', reviseFin: 'Очень хорошо!',
  bravo: 'Браво, {nom}!', bine: 'Хорошо, {nom}!', nimicAzi: 'Сегодня ничего',
  saisonPrintemps: 'Пришла весна!', saisonEte: 'Лето в разгаре!', saisonAutomne: 'Пришла осень.', saisonHiver: 'Зима стучится в дверь.',
  feteDouble: 'Двойной праздник!', feteAttend: 'Тебе пришла открытка!', feteSalutari: 'Привет из России!', fetePoste: 'МОСКВА',
  feteCatre: 'Кому: {nom}', feteAcasa: 'Дом', fetePrietenii: 'Твои друзья желают тебе:',
  journee: 'Как прошёл твой день?', parfait: 'Отлично!', presqueParfait: 'Почти идеально!', bienTravaille: 'Молодец!', juste: 'Верно!',
  serieAbri: 'Твоя серия сохранена', flammeReprend: 'Огонёк снова горит', themeMaitrise: 'Тема освоена!',
  achete: 'Куплено!', felicitations: 'Поздравляю!', bonjourNom: 'Привет, {nom}!', serieDebut: 'Твоя серия начинается сегодня!',
}

const FR: Record<PhraseId, string> = {
  salutMatin: 'Bonjour', salutJour: 'Bon après-midi', salutSoir: 'Bonsoir',
  bulleConjugaison: 'Bien ! Les verbes ?', bulleGrammaire: 'Bravo ! La grammaire ?', bulleQuiz: 'Un petit quiz ?', bulleFini: 'C’est tout pour aujourd’hui !',
  bulleFlamme: 'La flamme dort.', bulleRetour: 'Content de te revoir !', bulleEncore: 'Allez, encore un peu !', bulleDebut: 'On y va !',
  defiEssais: 'Allez, on y arrive !',
  reviseDebut: 'On révise !', reviseLecon: 'Et une leçon !', reviseVerbes: 'Place aux verbes !', reviseFin: 'Très bien !',
  bravo: 'Bravo, {nom} !', bine: 'Bien, {nom} !', nimicAzi: 'Rien aujourd’hui',
  saisonPrintemps: 'Le printemps est arrivé !', saisonEte: 'L’été bat son plein !', saisonAutomne: 'L’automne est arrivé.', saisonHiver: 'L’hiver frappe à la porte.',
  feteDouble: 'Double fête !', feteAttend: 'Tu as reçu une carte !', feteSalutari: 'Salutations de France !', fetePoste: 'PARIS',
  feteCatre: 'Pour : {nom}', feteAcasa: 'À la maison', fetePrietenii: 'Tes amis te souhaitent :',
  journee: 'Qu’est-ce que tu as fait aujourd’hui ?', parfait: 'Parfait !', presqueParfait: 'Presque parfait !', bienTravaille: 'Bien travaillé !', juste: 'Bien !',
  serieAbri: 'Ta série est à l’abri', flammeReprend: 'La flamme brûle à nouveau', themeMaitrise: 'Thème maîtrisé !',
  achete: 'Acheté !', felicitations: 'Félicitations !', bonjourNom: 'Bonjour, {nom} !', serieDebut: 'Ta série commence aujourd’hui !',
}

const DE: Record<PhraseId, string> = {
  salutMatin: 'Guten Morgen', salutJour: 'Guten Tag', salutSoir: 'Guten Abend',
  bulleConjugaison: 'Gut! Verben?', bulleGrammaire: 'Bravo! Grammatik?', bulleQuiz: 'Ein kurzes Quiz?', bulleFini: 'Das war’s für heute!',
  bulleFlamme: 'Die Flamme schläft.', bulleRetour: 'Schön, dass du wieder da bist!', bulleEncore: 'Komm, noch ein bisschen!', bulleDebut: 'Los geht’s!',
  defiEssais: 'Komm, wir schaffen alle!',
  reviseDebut: 'Wir wiederholen!', reviseLecon: 'Und eine Lektion!', reviseVerbes: 'Jetzt die Verben!', reviseFin: 'Sehr gut!',
  bravo: 'Super, {nom}!', bine: 'Gut, {nom}!', nimicAzi: 'Heute nichts',
  saisonPrintemps: 'Der Frühling ist da!', saisonEte: 'Der Sommer steht in voller Blüte!', saisonAutomne: 'Der Herbst ist da.', saisonHiver: 'Der Winter klopft an die Tür.',
  feteDouble: 'Doppeltes Fest!', feteAttend: 'Du hast eine Karte bekommen!', feteSalutari: 'Grüße aus Moldau!', fetePoste: 'BREMEN',
  feteCatre: 'An: {nom}', feteAcasa: 'Zu Hause', fetePrietenii: 'Deine Freunde wünschen dir:',
  journee: 'Was hast du heute gemacht?', parfait: 'Perfekt!', presqueParfait: 'Fast perfekt!', bienTravaille: 'Gut gemacht!', juste: 'Gut!',
  serieAbri: 'Deine Serie ist in Sicherheit', flammeReprend: 'Die Flamme brennt wieder', themeMaitrise: 'Thema gemeistert!',
  achete: 'Gekauft!', felicitations: 'Glückwunsch!', bonjourNom: 'Hallo, {nom}!', serieDebut: 'Deine Serie beginnt heute!',
}

const IT: Record<PhraseId, string> = {
  salutMatin: 'Buongiorno', salutJour: 'Buon pomeriggio', salutSoir: 'Buonasera',
  bulleConjugaison: 'Bene! I verbi?', bulleGrammaire: 'Bravo! La grammatica?', bulleQuiz: 'Un quiz veloce?', bulleFini: 'Per oggi è tutto!',
  bulleFlamme: 'La fiamma dorme.', bulleRetour: 'Che bello rivederti!', bulleEncore: 'Dai, ancora un po’!', bulleDebut: 'Si parte!',
  defiEssais: 'Dai, ce la facciamo!',
  reviseDebut: 'Ripassiamo!', reviseLecon: 'E una lezione!', reviseVerbes: 'Ora i verbi!', reviseFin: 'Molto bene!',
  bravo: 'Ben fatto, {nom}!', bine: 'Bene, {nom}!', nimicAzi: 'Niente oggi',
  saisonPrintemps: 'È arrivata la primavera!', saisonEte: 'L’estate è nel pieno!', saisonAutomne: 'È arrivato l’autunno.', saisonHiver: 'L’inverno bussa alla porta.',
  feteDouble: 'Festa doppia!', feteAttend: 'Hai ricevuto una cartolina!', feteSalutari: 'Saluti dalla Moldavia!', fetePoste: 'ROMA',
  feteCatre: 'Per: {nom}', feteAcasa: 'A casa', fetePrietenii: 'I tuoi amici ti augurano:',
  journee: 'Che cosa hai fatto oggi?', parfait: 'Perfetto!', presqueParfait: 'Quasi perfetto!', bienTravaille: 'Ottimo lavoro!', juste: 'Bene!',
  serieAbri: 'La tua serie è al sicuro', flammeReprend: 'La fiamma arde di nuovo', themeMaitrise: 'Ora padroneggi questo tema!',
  achete: 'Comprato!', felicitations: 'Congratulazioni!', bonjourNom: 'Ciao, {nom}!', serieDebut: 'La tua serie comincia oggi!',
}

const PL: Record<PhraseId, string> = {
  salutMatin: 'Dzień dobry', salutJour: 'Dzień dobry', salutSoir: 'Dobry wieczór',
  bulleConjugaison: 'Dobrze! Czasowniki?', bulleGrammaire: 'Brawo! Gramatyka?', bulleQuiz: 'Szybki quiz?', bulleFini: 'To wszystko na dziś!',
  bulleFlamme: 'Płomyk śpi.', bulleRetour: 'Miło cię znów widzieć!', bulleEncore: 'No dalej, jeszcze trochę!', bulleDebut: 'Zaczynamy!',
  defiEssais: 'No dalej, zbierzmy wszystkie!',
  reviseDebut: 'Powtarzamy!', reviseLecon: 'I jeszcze lekcja!', reviseVerbes: 'Teraz czasowniki!', reviseFin: 'Bardzo dobrze!',
  bravo: 'Brawo, {nom}!', bine: 'Dobrze, {nom}!', nimicAzi: 'Dziś nic',
  saisonPrintemps: 'Przyszła wiosna!', saisonEte: 'Lato w pełni!', saisonAutomne: 'Przyszła jesień.', saisonHiver: 'Zima puka do drzwi.',
  feteDouble: 'Podwójne święto!', feteAttend: 'Masz nową kartkę!', feteSalutari: 'Pozdrowienia z Polski!', fetePoste: 'WARSZAWA',
  feteCatre: 'Do: {nom}', feteAcasa: 'W domu', fetePrietenii: 'Twoi przyjaciele życzą ci:',
  journee: 'Jak ci minął dzień?', parfait: 'Idealnie!', presqueParfait: 'Prawie idealnie!', bienTravaille: 'Dobra robota!', juste: 'Dobrze!',
  serieAbri: 'Twoja seria jest bezpieczna', flammeReprend: 'Płomyk znów płonie', themeMaitrise: 'Temat opanowany!',
  achete: 'Kupione!', felicitations: 'Gratulacje!', bonjourNom: 'Dzień dobry, {nom}!', serieDebut: 'Twoja seria zaczyna się dzisiaj!',
}

const EL: Record<PhraseId, string> = {
  salutMatin: 'Καλημέρα', salutJour: 'Καλό μεσημέρι', salutSoir: 'Καλησπέρα',
  bulleConjugaison: 'Μπράβο! Ρήματα;', bulleGrammaire: 'Μπράβο! Γραμματική;', bulleQuiz: 'Ένα γρήγορο κουίζ;', bulleFini: 'Αυτά για σήμερα!',
  bulleFlamme: 'Η φλόγα κοιμάται.', bulleRetour: 'Καλώς ήρθες πάλι!', bulleEncore: 'Έλα, λίγο ακόμα!', bulleDebut: 'Ας ξεκινήσουμε!',
  defiEssais: 'Έλα, να τα μαζέψουμε όλα!',
  reviseDebut: 'Ας επαναλάβουμε!', reviseLecon: 'Και ένα μάθημα ακόμα!', reviseVerbes: 'Τώρα τα ρήματα!', reviseFin: 'Πολύ καλά!',
  bravo: 'Μπράβο, {nom}!', bine: 'Καλά, {nom}!', nimicAzi: 'Σήμερα τίποτα',
  saisonPrintemps: 'Ήρθε η άνοιξη!', saisonEte: 'Το καλοκαίρι είναι στο απόγειό του!', saisonAutomne: 'Ήρθε το φθινόπωρο.', saisonHiver: 'Ο χειμώνας χτυπά την πόρτα.',
  feteDouble: 'Διπλή γιορτή!', feteAttend: 'Σου ήρθε μια κάρτα!', feteSalutari: 'Χαιρετίσματα από την Ελλάδα!', fetePoste: 'ΑΘΗΝΑ',
  feteCatre: 'Προς: {nom}', feteAcasa: 'Σπίτι', fetePrietenii: 'Οι φίλοι σου σου εύχονται:',
  journee: 'Τι έκανες σήμερα;', parfait: 'Τέλεια!', presqueParfait: 'Σχεδόν τέλεια!', bienTravaille: 'Καλή δουλειά!', juste: 'Ωραία!',
  serieAbri: 'Το σερί σου είναι ασφαλές', flammeReprend: 'Η φλόγα ανάβει ξανά', themeMaitrise: 'Έμαθες όλο το θέμα!',
  achete: 'Αγοράστηκε!', felicitations: 'Συγχαρητήρια!', bonjourNom: 'Γεια σου, {nom}!', serieDebut: 'Το σερί σου ξεκινά σήμερα!',
}

const UK: Record<PhraseId, string> = {
  salutMatin: 'Доброго ранку', salutJour: 'Добрий день', salutSoir: 'Добрий вечір',
  bulleConjugaison: 'Чудово! Дієслова?', bulleGrammaire: 'Браво! Граматика?', bulleQuiz: 'Швидка вікторина?', bulleFini: 'На сьогодні все!',
  bulleFlamme: 'Полум’я спить.', bulleRetour: 'Радий тебе знову бачити!', bulleEncore: 'Давай, ще трохи!', bulleDebut: 'Починаємо!',
  defiEssais: 'Давай, зберімо всі!',
  reviseDebut: 'Повторюємо!', reviseLecon: 'І ще один урок!', reviseVerbes: 'Тепер дієслова!', reviseFin: 'Дуже добре!',
  bravo: 'Браво, {nom}!', bine: 'Добре, {nom}!', nimicAzi: 'Сьогодні нічого',
  saisonPrintemps: 'Прийшла весна!', saisonEte: 'Літо в розпалі!', saisonAutomne: 'Прийшла осінь.', saisonHiver: 'Зима стукає у двері.',
  feteDouble: 'Подвійне свято!', feteAttend: 'Тобі прийшла листівка!', feteSalutari: 'Вітання з України!', fetePoste: 'КИЇВ',
  feteCatre: 'Кому: {nom}', feteAcasa: 'Вдома', fetePrietenii: 'Твої друзі тобі бажають:',
  journee: 'Як минув твій день?', parfait: 'Ідеально!', presqueParfait: 'Майже ідеально!', bienTravaille: 'Гарна робота!', juste: 'Добре!',
  serieAbri: 'Твоя серія в безпеці', flammeReprend: 'Полум’я знову горить', themeMaitrise: 'Тему опановано!',
  achete: 'Куплено!', felicitations: 'Вітаємо!', bonjourNom: 'Добрий день, {nom}!', serieDebut: 'Твоя серія починається сьогодні!',
}

const SW: Record<PhraseId, string> = {
  salutMatin: 'Habari za asubuhi', salutJour: 'Habari za mchana', salutSoir: 'Habari za jioni',
  bulleConjugaison: 'Hongera! Vitenzi?', bulleGrammaire: 'Hongera! Sarufi?', bulleQuiz: 'Jaribio la haraka?', bulleFini: 'Hiyo inatosha leo!',
  bulleFlamme: 'Moto umelala.', bulleRetour: 'Karibu tena!', bulleEncore: 'Haya, kidogo tu!', bulleDebut: 'Tuanze!',
  defiEssais: 'Haya, tuyakusanye yote!',
  reviseDebut: 'Turudie!', reviseLecon: 'Na somo moja zaidi!', reviseVerbes: 'Sasa vitenzi!', reviseFin: 'Vizuri sana!',
  bravo: 'Hongera, {nom}!', bine: 'Vizuri, {nom}!', nimicAzi: 'Hakuna leo',
  saisonPrintemps: 'Machipuo yamefika!', saisonEte: 'Kiangazi kimekolea!', saisonAutomne: 'Vuli imefika.', saisonHiver: 'Majira ya baridi yanabisha hodi.',
  feteDouble: 'Sikukuu mbili!', feteAttend: 'Umepata kadi!', feteSalutari: 'Salamu kutoka Tanzania!', fetePoste: 'ZANZIBAR',
  feteCatre: 'Kwa: {nom}', feteAcasa: 'Nyumbani', fetePrietenii: 'Marafiki zako wanakutakia:',
  journee: 'Ulifanya nini leo?', parfait: 'Kamilifu!', presqueParfait: 'Karibu kamilifu!', bienTravaille: 'Kazi nzuri!', juste: 'Sawa!',
  serieAbri: 'Mfululizo wako uko salama', flammeReprend: 'Moto umewaka tena', themeMaitrise: 'Umeimudu mada hii!',
  achete: 'Imenunuliwa!', felicitations: 'Hongera!', bonjourNom: 'Habari, {nom}!', serieDebut: 'Mfululizo wako unaanza leo!',
}

/** En kana, avec des espaces entre les mots : ces phrases passent par des écrans qui ne montrent pas les furigana. */
const JA: Record<PhraseId, string> = {
  salutMatin: 'おはよう ございます', salutJour: 'こんにちは', salutSoir: 'こんばんは',
  bulleConjugaison: 'いいね！つぎは どうし？', bulleGrammaire: 'すごい！つぎは ぶんぽう？', bulleQuiz: 'ちょっと クイズは どう？', bulleFini: 'きょうは これで おしまい！',
  bulleFlamme: 'ひが ねむって いるよ。', bulleRetour: 'おかえり！', bulleEncore: 'さあ、もう すこし！', bulleDebut: 'さあ、はじめよう！',
  defiEssais: 'さあ、ぜんぶ あつめよう！',
  reviseDebut: 'ふくしゅう しよう！', reviseLecon: 'レッスンも ひとつ！', reviseVerbes: 'つぎは どうし！', reviseFin: 'とても いいね！',
  bravo: 'すごい、{nom}さん！', bine: 'いいね、{nom}さん！', nimicAzi: 'きょうは なにも ないよ',
  saisonPrintemps: 'はるが きたよ！', saisonEte: 'なつ まっさかり！', saisonAutomne: 'あきが きたよ。', saisonHiver: 'ふゆが もう そこまで きているよ。',
  feteDouble: 'おいわいが ふたつ！', feteAttend: 'カードが とどいたよ！', feteSalutari: 'にほんから こんにちは！', fetePoste: 'とうきょう',
  feteCatre: '{nom}さんへ', feteAcasa: 'おうち', fetePrietenii: 'ともだちからの おいわい：',
  journee: 'きょうは なにを した？', parfait: 'かんぺき！', presqueParfait: 'もう すこしで かんぺき！', bienTravaille: 'よく できました！', juste: 'せいかい！',
  serieAbri: 'れんぞく きろくは ぶじだよ', flammeReprend: 'ひが また ともったよ', themeMaitrise: 'この テーマは ばっちり！',
  achete: 'かいました！', felicitations: 'おめでとう！', bonjourNom: 'こんにちは、{nom}さん！', serieDebut: 'れんぞく きろく、きょうから スタート！',
}
const KO: Record<PhraseId, string> = {
  salutMatin: '좋은 아침이에요', salutJour: '안녕하세요', salutSoir: '좋은 저녁이에요',
  bulleConjugaison: '좋아요! 동사 할까요?', bulleGrammaire: '잘했어요! 문법 할까요?', bulleQuiz: '퀴즈 하나 할까요?', bulleFini: '오늘은 여기까지!',
  bulleFlamme: '불꽃이 자고 있어요.', bulleRetour: '어서 와요!', bulleEncore: '자, 조금만 더!', bulleDebut: '자, 시작해요!',
  defiEssais: '자, 다 잡아 봐요!',
  reviseDebut: '복습해요!', reviseLecon: '수업도 하나!', reviseVerbes: '이제 동사!', reviseFin: '아주 좋아요!',
  bravo: '잘했어요, {nom} 씨!', bine: '좋아요, {nom} 씨!', nimicAzi: '오늘은 없어요',
  saisonPrintemps: '봄이 왔어요!', saisonEte: '한여름이에요!', saisonAutomne: '가을이 왔어요.', saisonHiver: '겨울이 코앞이에요.',
  feteDouble: '겹경사예요!', feteAttend: '카드가 왔어요!', feteSalutari: '한국에서 안녕하세요!', fetePoste: '서울',
  feteCatre: '{nom} 씨에게', feteAcasa: '집', fetePrietenii: '친구들의 축하:',
  journee: '오늘 뭐 했어요?', parfait: '완벽해요!', presqueParfait: '거의 완벽해요!', bienTravaille: '잘했어요!', juste: '맞아요!',
  serieAbri: '연속 기록은 안전해요', flammeReprend: '불꽃이 다시 켜졌어요', themeMaitrise: '이 주제는 완벽해요!',
  achete: '샀어요!', felicitations: '축하해요!', bonjourNom: '안녕하세요, {nom} 씨!', serieDebut: '연속 기록, 오늘부터 시작!',
}

/** Jours comptés en japonais : lectures propres à ces nombres (« なのか », « はつか »), jamais « 7にち ». */
const JA_JOURS: Record<number, string> = {
  2: 'ふつか', 3: 'みっか', 4: 'よっか', 5: 'いつか', 6: 'むいか', 7: 'なのか', 8: 'ようか', 9: 'ここのか', 10: 'とおか', 14: 'じゅうよっか', 20: 'はつか', 24: 'にじゅうよっか',
}

/** En caractères seulement, sans pinyin : ces phrases passent par des écrans qui ne le montrent pas. */
const ZH: Record<PhraseId, string> = {
  salutMatin: '早上好', salutJour: '你好', salutSoir: '晚上好',
  bulleConjugaison: '不错！练练动词？', bulleGrammaire: '太棒了！练练语法？', bulleQuiz: '来个小测验？', bulleFini: '今天就到这儿！',
  bulleFlamme: '火苗睡着了。', bulleRetour: '欢迎回来！', bulleEncore: '来，再加把劲！', bulleDebut: '来，开始吧！',
  defiEssais: '来，把它们都收集起来！',
  reviseDebut: '我们来复习吧！', reviseLecon: '再学一课！', reviseVerbes: '现在练动词！', reviseFin: '非常好！',
  bravo: '太棒了，{nom}！', bine: '不错，{nom}！', nimicAzi: '今天什么也没有',
  saisonPrintemps: '春天来了！', saisonEte: '正是盛夏！', saisonAutomne: '秋天来了。', saisonHiver: '冬天快到了。',
  feteDouble: '双喜临门！', feteAttend: '你收到一张贺卡！', feteSalutari: '来自中国的问候！', fetePoste: '北京',
  feteCatre: '致：{nom}', feteAcasa: '家', fetePrietenii: '朋友们祝你：',
  journee: '你今天做了什么？', parfait: '完美！', presqueParfait: '差一点就完美了！', bienTravaille: '做得好！', juste: '对了！',
  serieAbri: '你的连续记录很安全', flammeReprend: '火苗又亮了', themeMaitrise: '这个主题你全学会了！',
  achete: '买到了！', felicitations: '恭喜你！', bonjourNom: '你好，{nom}！', serieDebut: '你的连续记录从今天开始！',
}

const PHRASES: Partial<Record<LangCode, Record<PhraseId, string>>> = { ro: RO, en: EN, es: ES, de: DE, it: IT, ru: RU, pl: PL, el: EL, uk: UK, sw: SW, ja: JA, zh: ZH, ko: KO, fr: FR }

/** La phrase dans la langue apprise (roumain si cette langue n'a pas encore ses phrases). */
export function phrase(id: PhraseId, lang: LangCode = getTargetLang()): string {
  return (PHRASES[lang] ?? RO)[id]
}

/** [phrase apprise, traduction] pour la bulle ; sans traduction quand l'interface est déjà dans la langue apprise. */
export function pair(id: PhraseId, translation: string): string[] {
  return getUiLang() === getTargetLang() ? [phrase(id)] : [phrase(id), translation]
}

/** Accord d'un nom compté dans la langue apprise (« 1 день, 2 дня, 5 дней »), d'après les formes données. */
function accord(lang: LangCode, n: number, formes: Partial<Record<Intl.LDMLPluralRule, string>> & { other: string }): string {
  return formes[new Intl.PluralRules(lang).select(n)] ?? formes.other
}

// Le roumain écrit ces nombres en toutes lettres : ses formules restent dans `celebration.ts`, `praise.ts` et le catalogue.
type Nombre = (n: number) => string
const JOURS_DE_SUITE: Partial<Record<LangCode, Nombre>> = {
  en: (n) => `${n} ${accord('en', n, { one: 'day', other: 'days' })} in a row!`,
  es: (n) => `¡${n} ${accord('es', n, { one: 'día seguido', other: 'días seguidos' })}!`,
  de: (n) => `${n} ${accord('de', n, { one: 'Tag', other: 'Tage' })} in Folge!`,
  it: (n) => `${n} ${accord('it', n, { one: 'giorno', other: 'giorni' })} di fila!`,
  ru: (n) => `${n} ${accord('ru', n, { one: 'день', few: 'дня', other: 'дней' })} подряд!`,
  pl: (n) => `${n} ${accord('pl', n, { one: 'dzień', other: 'dni' })} z rzędu!`,
  fr: (n) => `${n} ${accord('fr', n, { one: 'jour', other: 'jours' })} d’affilée !`,
  el: (n) => `${n} ${accord('el', n, { one: 'μέρα', other: 'μέρες' })} στη σειρά!`,
  uk: (n) => `${n} ${accord('uk', n, { one: 'день', few: 'дні', other: 'днів' })} поспіль!`,
  sw: (n) => `Siku ${n} mfululizo!`,
  ja: (n) => `${JA_JOURS[n] ?? `${n}にち`} れんぞく！`,
  zh: (n) => `连续${n}天！`,
  ko: (n) => `${n}일 연속!`,
}
/** Bonnes réponses d'affilée : fêtées de 5 en 5, donc toujours au pluriel. */
const REPONSES_DE_SUITE: Partial<Record<LangCode, Nombre>> = {
  en: (n) => `${n} in a row!`, es: (n) => `¡${n} seguidas!`, de: (n) => `${n} in Folge!`, it: (n) => `${n} di fila!`, ru: (n) => `${n} подряд!`,
  pl: (n) => `${n} z rzędu!`, fr: (n) => `${n} d’affilée !`, el: (n) => `${n} στη σειρά!`, uk: (n) => `${n} поспіль!`, sw: (n) => `${n} mfululizo!`, ja: (n) => `${n}もん れんぞく！`, zh: (n) => `连续答对${n}题！`, ko: (n) => `${n}문제 연속!`,
}
const NOMBRE_DE_MOTS: Partial<Record<LangCode, Nombre>> = {
  en: (n) => `${n} ${accord('en', n, { one: 'word', other: 'words' })}!`,
  es: (n) => `¡${n} ${accord('es', n, { one: 'palabra', other: 'palabras' })}!`,
  de: (n) => `${n} ${accord('de', n, { one: 'Wort', other: 'Wörter' })}!`,
  it: (n) => `${n} ${accord('it', n, { one: 'parola', other: 'parole' })}!`,
  ru: (n) => `${n} ${accord('ru', n, { one: 'слово', few: 'слова', other: 'слов' })}!`,
  pl: (n) => `${n} ${accord('pl', n, { one: 'słowo', few: 'słowa', other: 'słów' })}!`,
  fr: (n) => `${n} ${accord('fr', n, { one: 'mot', other: 'mots' })} !`,
  el: (n) => `${n} ${accord('el', n, { one: 'λέξη', other: 'λέξεις' })}!`,
  uk: (n) => `${n} ${accord('uk', n, { one: 'слово', few: 'слова', other: 'слів' })}!`,
  sw: (n) => `Maneno ${n}!`,
  ja: (n) => `たんご ${n}こ！`,
  zh: (n) => `${n}个词！`,
  ko: (n) => `단어 ${n}개!`,
}

/** « 7 jours d'affilée » dans la langue apprise ; rien en roumain, qui a sa propre formule. */
export const joursDeSuite = (n: number, lang: LangCode = getTargetLang()): string | undefined => JOURS_DE_SUITE[lang]?.(n)
/** « 5 d'affilée » (bonnes réponses) dans la langue apprise ; rien en roumain. */
export const reponsesDeSuite = (n: number, lang: LangCode = getTargetLang()): string | undefined => REPONSES_DE_SUITE[lang]?.(n)
/** « 25 mots » dans la langue apprise ; rien en roumain. */
export const nombreDeMots = (n: number, lang: LangCode = getTargetLang()): string | undefined => NOMBRE_DE_MOTS[lang]?.(n)
/** L'interface est déjà dans la langue apprise : la traduction répéterait la phrase. */
export const sansTraduction = (): boolean => getUiLang() === getTargetLang()
