// The words No Ugh draws from. Two lists with different jobs: the daily answer
// is drawn from the common words below, one pool per word length, while a guess
// only has to be a real word — checked against the public-domain ENABLE list
// that ships beside the app and is filtered by the blocklist at the bottom.

// Four-letter answers: plain everyday words a family would recognise.
const RAW4 = `
able acre aged aide airy akin alas ally aloe also alto amid ammo apex aqua arch area army atom
aunt auto avid away axis baby back bake bald ball band bank barn base bath beam bean bear beat
beef been beer bell belt bend best bike bill bird bite blue boat body bold bolt bone book boom
boot born boss both bowl brew bulb bulk bull bump burn bury bush busy buzz cafe cage cake calf
call calm camp cane card care cart case cash cast cave cell cent chef chew chic chip chop city
clam claw clay clip club clue coal coat code coil coin cold colt comb come cook cool cope copy
cord core cork corn cost cozy crab crew crib crop crow cube cuff curl dare dark dart dash data
date dawn days dead deaf dean dear debt deck deed deep deer dent desk dial dice diet dime dine
dirt dish disk dive dock does dome done door dose dove down draw drew drip drop drum duck duel
dull dump dusk dust duty each earn ease east easy echo edge edit else emit envy epic even ever
evil exam exit eyes face fact fade fail fair fall fame farm fast fate fear feat feed feel feet
fell felt fern file fill film find fine fire firm fish five flag flat flaw flea flee flew flex
flip flow foam fold folk fond font food fool foot fork form fort four free frog from fuel full
fund fuse gain game gate gave gaze gear gene gift girl give glad glow glue goal goat gold golf
gone good gown grab gram gray grew grid grim grin grip grow gulf hail hair half hall hand hang
hard harm harp haul have hawk haze heal heap hear heat heel held helm help herb herd here hero
hide high hike hill hint hire hive hold hole home hook hope horn hose host hour huge hunt hurt
icon idea idle inch into iron item jade jazz join joke jump jury just keen keep kept keys kick
kind king kiss kite knee knit knob knot know lace lake lamb lamp land lane last late lawn lead
leaf lean leap left lend lens less life lift like lily lime line link lion list live load loaf
loan lock loft logo long look loop lord lose loss lost loud love luck lung made mail main make
mall many mark mask mass mate math meal mean meat meet melt menu mess mile milk mill mind mine
mint miss mist mode moon more moss most moth move much mule must myth nail name navy near neat
neck need nest news next nice nine node none noon nose note noun oath obey odds okay once only
onto open oval oven over pace pack page paid pail pain pair palm park part pass past path peak
pear peas peel peer perk pest pick pier pile pill pine pink pipe pity plan play plea plot plow
plug plus poem poet pole poll pond pony pool poor pork port pose post pour pray prey pull pump
pure push quit quiz race rack raft rage raid rail rain rake ramp rank rare rate rave read real
reap rear reef rest rice rich ride ring ripe rise risk road roam roar robe rock rode role roll
roof room root rope rose ruin rule rush rust sage sail sale salt same sand sang save seal seam
seat seed seek seem seen self sell send sent ship shoe shop shot show sick side sign silk sing
sink site size skin skip sled slip slot slow snap snow soap sock soda sofa soft soil sold sole
some song soon sort soul soup sour spin spot star stay stem step stew stir stop such suit sung
sure surf swim tail take tale talk tall tank tape task team tear tell tent term test than that
them then they thin this tide tidy tile time tiny tire toad toes tone tool torn tour town tree
trim trip true tube tune turn twin type unit upon urge used user vase vast veil very vest view
vine visa void vote wage wait wake walk wall want warm warn wash wave weak wear week well went
were west what when wide wife wild will wind wine wing wire wise wish with wolf wood wool word
wore work worm wrap yard yarn year your zero zone zoom
`;

// Five-letter answers.
const RAW5 = `
about above acids acres actor acute added admin admit adopt adult after again agent aging agree
ahead aimed alarm album alert alias alien align alike alive allow alloy alone along alpha alter
amber amend amino among angel anger angle angry annex apart apple apply areas arena argue arise
armed armor array arrow aside asked asset atlas audio avoid award aware awful bacon badge badly
baker bands banks based bases basic basin basis batch baths beach beads beans bears beast beats
began begin begun being belle belly below belts bench berry bible bikes bills bingo birds birth
black blade blame blank blast blend bless blind blink block blond blood bloom blues board boats
bonds bones bonus books boost booth boots bored bound boxed boxes brain brake brand brass brave
bread break breed brick bride brief bring broad broke brook brown brush bucks buddy build built
bunch bunny burns burst buses buyer cabin cable cache cakes calls camel camps canal candy canon
cards cargo carry cases catch cause cedar cells cents chain chair chaos charm chart chase cheap
cheat check chess chest chick chief child chile china chips choir chose chuck cited civic civil
claim class clean clear clerk click cliff climb clips clock clone close cloth cloud clubs coach
coast coins colon color comes comic condo coral corps costa costs could count court cover crack
craft crash crazy cream creek crest crops cross crowd crown crude cubic curve cycle daddy daily
dairy daisy dance dated dates dealt debut decor delay delta dense depot depth derby diary digit
doing dolls donor doors doubt dozen draft drain drama drawn draws dream dress dried drill drink
drive drops drove drums dryer dutch dying eagle early earth edges eight elder elect elite email
empty ended enemy enjoy enter entry equal error essay event every exact excel exist extra faced
faces facts fails fairy faith falls false fancy fares farms fatal fault favor fears feeds feels
fence fever fewer fiber fibre field fifth fifty fight filed files films final finds fired fires
firms first fixed fixes flags flame flash fleet flesh float flood floor flour flows fluid flush
flyer focal focus folks foods force forge forms forth forty forum found frame frank fraud fresh
front frost fruit fully funds funky funny fuzzy gains games gamma gates gauge genes genre ghost
giant gifts girls given gives glass globe glory gnome goals going goods grace grade grain grand
grant graph grass grave great green grill gross group grove grown grows guard guess guest guide
guild hairy hands handy happy haven heads heard heart heavy hello helps hence herbs highs hills
hints hired hobby holds holes holly homes honey honor hoped hopes horse hosts hotel hours house
human humor ideal ideas image inbox index indie inner input inter issue items ivory jeans joins
joint jokes judge juice karma keeps kinda kinds kings kitty knife knock known knows label labor
laden lakes lamps lance lands lanes large laser later laugh layer leads learn lease least leave
legal lemon level light liked likes limit lined lines links lions lists lived liver lives loads
loans lobby local locks lodge logic looks loops loose lotus loved lover loves lower lucky lunch
lying lyric macro magic mails major maker makes males manor maple march marks marsh mason match
maybe mayor meals means meant medal media meets menus mercy merge merit merry metal meter metro
might miles mills minds mines minor minus mixed mixer model modes money month moral motel motor
mount mouse mouth moved moves movie music nails named names naval needs nerve never newer newly
night noble noise north noted notes novel nurse nylon oasis occur ocean offer often older olive
omega onion opens opera orbit order organ other ought outer owned owner oxide ozone packs pages
paint pairs panel pants paper parks parts party pasta paste patch paths patio peace pearl peers
penny phase phone photo piano picks piece pills pilot pipes pitch pizza place plain plane plans
plant plate plays plaza plots poems point poker polar polls pools ports posts pound power press
price pride prime print prior prize probe proof proud prove proxy pulse pumps punch puppy purse
queen query quest queue quick quiet quilt quite quote races racks radar radio raise rally ranch
range ranks rapid rated rates ratio reach reads ready realm rebel refer relax relay renew reply
reset rider rides ridge right rings risks river roads robot rocks rocky roles rolls rooms roots
roses rouge rough round route rover royal rugby ruled rules rural safer saint salad sales salon
satin sauce saved saver saves scale scary scene scoop scope score scout screw scuba seats seeds
seeks seems sells sends sense serum serve seven shade shaft shake shall shame shape share shark
sharp sheep sheer sheet shelf shell shift shine ships shirt shock shoes shoot shops shore short
shots shown shows sides sight signs silly since sites sixth sized sizes skill skins skirt sleep
slide slope slots small smart smell smile smoke snake socks solar solid solve songs sonic sorry
sorts souls sound south space spare speak speed spell spend spent spice spies spine split spoke
sport spots spray squad stack staff stage stake stamp stand stars start state stays steal steam
steel steps stick still stock stone stood stops store storm story strap strip stuck study stuff
style sugar suite suits sunny super surge sweet swift swing swiss sword table taken takes tales
talks tanks tapes tasks taste taxes teach teams tears teens teeth tells terms tests thank theft
their theme there these thick thing think third those three throw thumb tiger tight tiles timer
times tired tires title today token toner tones tools tooth topic total touch tough tours tower
towns trace track tract trade trail train trash treat trees trend trial tribe trick tried tries
trips trout truck truly trunk trust truth tunes turns twice twins twist types ultra uncle under
union unity until upper upset urban usage users using usual valid value valve vault venue verse
video views villa vinyl viral virus visit vista vital vocal voice voted votes wages wagon walks
walls wants waste watch water watts waves weeks weird wells whale wheat wheel where which while
white whole whose wider width winds wines wings wired wires witch wives woman women woods words
works world worry worse worst worth would wound wrist write wrong wrote yacht yards years yeast
yield young yours youth zones
`;

// Six-letter answers.
const RAW6 = `
aboard abroad absorb accent accept access accord across acting action active actual admire
advice advise affair afford afraid agency agenda agreed almond almost alpaca always amount
animal answer anthem anyway appeal appear around arrive artist aspect assist assume assure
attach attend author autumn avenue bakery balance ballot bamboo banana banner barely barrel
basket beauty become before behave behind belief belong better beyond bishop bitter blouse
bonnet border borrow bottle bottom bounce bounty branch breath breeze bridge bright broken
bronze bubble bucket budget buffet bundle burden bureau buried butter button buying cactus
camera campus cancel candle cannon canvas canyon carbon career carpet carrot carved castle
casual cattle caught celery cellar cement center cereal change chapel charge cheese cherry
choose chorus chosen church cinema circle circus citrus clever client clinic closet coffee
collar colony column comedy coming common cookie copper corner cotton couple course cousin
cradle create credit crisis critic custom dancer danger debate decade decent decide defeat
defend define degree delete demand denied depart depend desert design desire detail detect
device differ dinner direct doctor dollar donate donkey double dragon drawer driver during
easily editor effect effort eighth either eleven emerge employ enable ending energy engine
enough ensure entire escape estate except excite expect expert export extend fabric fairly
family famous farmer father faucet fellow female fierce figure filter finale finger finish
flavor flight flower fluent flying folder follow forest forget formal former fossil foster
fourth freeze friend frozen future gallon garage garden garlic gather gentle gerbil gifted
ginger glance global golden gospel govern growth guitar hammer handle happen harbor hardly
harvest having health heaven height helmet hidden hockey hollow honest humble hunger impact
import income indeed infant inform injury insect inside insist intend invite island itself
jacket jaguar jigsaw jungle junior kettle kitten knight ladder laptop launch lawyer leader
league leaves legacy legend length lesson letter likely limits liquid listen little lively
living lizard locker lonely longer lovely luxury magnet mammal manage manner marble margin
market master matter meadow medium melody member memory mentor method middle mighty minute
mirror mobile modern modest moment monkey mother motion museum mutual myself narrow nation
native nature nearby nearly needle nephew nickel nobody normal notice notion number object
obtain office online option orange orchid origin outfit output oxygen oyster packet paddle
palace parade parcel parent parish pastor peanut pebble pencil people pepper period permit
person pickle picnic pillow planet player plenty pocket poetry police polish polite poster
potato powder praise prayer prefer pretty prince profit prompt proper proven public purple
pursue puzzle quaint quartz rabbit rather reader reason recipe record reduce reform refuse
regard region regret reject relief remain remark remedy remote remove repair repeat report
rescue resist resort result retail retire return reveal review ribbon ritual rocket rotate
rubber runner safety salmon sample school screen script search season second secret secure
select senior series settle severe shadow silver simple simply singer single sister sketch
smooth soccer social source spirit spoken spring sprint square stable stairs statue steady
stitch stream street strict string stroll strong studio submit subtle sudden suffer summer
summit sunset survey switch symbol system tablet tackle tailor talent target taught temple
tender tennis thanks theory thirty though thread thrive thrown ticket tissue tomato tongue
toward travel trophy tunnel turkey turtle twenty unable unfair unique unless unlike update
useful vacant valley velvet verify versus vessel viewer village violet violin vision volume
waffle wander warmth wealth weight window winter wisdom wonder wooden worker writer yellow
yogurt zigzag
`;

// What a game word may never be. A plural reads as a list rather than a word,
// and an "-ed" or "-er" ending makes a family word game feel like a spelling
// drill — so the answer pools keep neither. "her" and "herd" are the only
// allowed exceptions to the -er rule.
//
// Plurals are caught by their ending, so every word ending in "s" is dropped
// unless it is genuinely singular (bus, glass, news, tennis ...). The few
// plurals that do not end in "s" are listed by hand.
const SINGULAR_S = new Set(`
alas alias atlas axis basis bless boss brass chaos chess class corps cross dress focus glass
grass gross guess kiss lens less loss lotus mass mess minus miss moss news oasis pass plus press
swiss this virus access across always cactus campus canvas chorus circus citrus crisis famous
series tennis unless versus
`.trim().split(/\s+/));

const IRREGULAR_PLURALS = new Set(['feet', 'teeth', 'people', 'women', 'men', 'children', 'mice', 'geese']);

// An answer is always a singular word in its present, base form: no plural, no
// past tense, no participle, no gerund, no comparative or superlative. That is
// what keeps every word readable on its own — "walked", "walking" and "walks"
// all point back at "walk", so the base word is the one that belongs.
//
// The "-ing" words that are nouns or base verbs rather than gerunds are the
// exception, and the past forms that cannot be spelled out by a suffix rule are
// listed below.
const ING_NOT_GERUND = new Set([
  'king', 'ring', 'sing', 'wing', 'bring', 'swing', 'thing', 'spring', 'string', 'during',
]);

const IRREGULAR_PAST = new Set(`
began begun bound broke broken built caught chose chosen dealt done drawn drew drove fell felt
flew found frozen gave given gone grew grown held hidden known left lost made meant paid rode
rose sang seen sent shot shown sold spoke spoken spent stood stuck taught torn thrown wore went
wrote
`.trim().split(/\s+/));

// "word" and "words" name the game's own material, which reads as a mistake
// when one of them comes up as the answer.
const META_WORDS = new Set(['word', 'words']);

const bannedAnswer = (word) => {
  if (META_WORDS.has(word) || IRREGULAR_PLURALS.has(word) || IRREGULAR_PAST.has(word)) return true;
  if (word.endsWith('ed')) return true;
  if (word.endsWith('ing') && !ING_NOT_GERUND.has(word)) return true;
  if (word.endsWith('er') && word !== 'her' && word !== 'herd') return true;
  if (word === 'best') return true;
  if (word.endsWith('s') && !SINGULAR_S.has(word)) return true;
  return false;
};

const pool = (raw, size) =>
  [...new Set(raw.trim().split(/\s+/))]
    .filter((word) => word.length === size)
    .filter((word) => !bannedAnswer(word));

export const ANSWERS_BY_LENGTH = {
  4: pool(RAW4, 4),
  5: pool(RAW5, 5),
  6: pool(RAW6, 6),
};

// Nothing crude, hateful or explicit ever reaches a player: the guess list is
// filtered through this set, and the answers above are chosen by hand.
const BLOCKED = new Set(
  `
anal anus arse arses ass asses bimbo bitch boner boners boob boobs booby bugger cock cocks coon
coons crap crappy craps cum cums cunt cunts dammit damn damned damns darkie darky dick dicks
dildo dildos dong dongs douche dyke dykes fag faggot fagot fags feces felch fuck fucked fucker
fucks gook gooks hentai homo homos honky hooker hookers horny hump humps idiot idiots injun japs
jism jizz kike kikes knob knobs labia meth midget milf mofo moron morons muff nazi nazis negro
nigga niggah niggas nigger orgasm orgy paki penis piss pissed pisser pisses poof poofs poon porn
porno pornos prick pricks pube pubes pubic pussy quim rape raped raper rapes rapist rectum
retard retards semen sex sexes sext sexts shag shags shat shit shite shits shitty skank slut
sluts slutty smut smutty sodomy spaz spazz spic spics spunk squaw squaws tit tits tittie titty
tosser tranny turd turds twat twats vagina wank wanks wanker whore whores wog wogs wop wops yid
yids
`
    .trim()
    .split(/\s+/)
);

// Accepted guesses: the public-domain ENABLE word list (Enhanced North American
// Benchmark Lexicon), four to six letters, read once from a text file and kept
// in memory rather than bundled here.
// Where that list lives. In a browser it sits beside the page on this app's own
// site. Inside the store app the page is served from the app's own bundle
// (capacitor://localhost), where the same path is answered by the bundle rather
// than by the site — and an app shell is not a word list, so every real guess
// came back unrecognised and no tile ever took its colour. The store app
// therefore reads the list from the live site, which serves it as plain text.
const SITE_URL = 'https://finbump-memory.base44.app';

// A browser page is served over http(s); the store app's WebView is not.
const servedByWeb = () => {
  try {
    return /^https?:$/.test(window.location.protocol);
  } catch {
    return false;
  }
};

const GUESS_FILE = servedByWeb()
  ? `${import.meta.env.BASE_URL}words/enable.txt`
  : `${SITE_URL}/words/enable.txt`;
let guessSet = null;
// Whether the full list was actually read. Until it has been — the first moments
// of a cold start, or a device that cannot reach the file at all — a guess is
// taken at face value rather than refused, so the board always answers with its
// colours instead of sitting grey.
let listRead = false;

export async function loadGuessWords() {
  if (guessSet) return guessSet;
  const answers = Object.values(ANSWERS_BY_LENGTH).flat();
  try {
    const res = await fetch(GUESS_FILE);
    const text = await res.text();
    // A page came back instead of the list: that is a failed read, never a
    // dictionary, so the common words below carry the game instead.
    if (!res.ok || text.trimStart().startsWith('<')) throw new Error('word list unavailable');
    const words = text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length >= 4 && word.length <= 6 && !BLOCKED.has(word));
    guessSet = new Set(words.concat(answers));
    listRead = true;
  } catch {
    // Offline on the very first visit: the common words still play.
    guessSet = new Set(answers);
  }
  return guessSet;
}

// Every word of one length the game accepts. The word-hunt layout uses this to
// check a pattern has enough real answers before it is ever shown.
export async function knownWordsOfLength(length) {
  const set = await loadGuessWords();
  return [...set].filter((word) => word.length === length);
}

export function isKnownWord(word) {
  const w = String(word).toLowerCase();
  if (BLOCKED.has(w)) return false;
  if (!listRead) return true;
  return guessSet.has(w);
}