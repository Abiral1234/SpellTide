// Source content for the puzzle calendar.
// One line per answer:  WORD | vague clue | medium clue | specific clue | fun fact
// `npm run content` turns this into src/data/answers.json, matching each
// weekday's word length (Mon 4 → Sun 7) and spreading themes out.
// Clues must never contain the answer itself (the validator checks this).

export const PINNED = {
  // date: word — special days get a fitting answer
  '2026-11-07': 'galaxy', // launch day
  '2026-12-25': 'sleigh',
  '2027-10-31': 'pumpkin',
};

export const THEMES = {
  Space: `
MOON | It changes shape, but not really | It tugs on Earth's oceans | Armstrong walked on it in 1969 | The Moon drifts about 3.8 cm farther from Earth every year.
STAR | You might wish on one | A giant glowing ball of plasma | The Sun is one | The Sun is a fairly ordinary star. Some stars are more than 1,000 times wider.
NOVA | Latin for "new" | A star that suddenly flares brighter | Add "super" for an even bigger blast | A nova happens when a white dwarf steals gas from a neighbouring star and the gas ignites.
ORBIT | A path you keep repeating | Gravity holds you on it | Earth's takes about 365 days | The International Space Station circles Earth every 90 minutes, so its crew sees about 16 sunrises a day.
COMET | A rare visitor | A ball of ice and dust | Halley's is the famous one | A comet's tail always points away from the Sun, pushed by solar wind and sunlight.
EARTH | Home | Third in line | The only planet not named after a god | Earth is the only planet in our solar system not named after a Greek or Roman god.
GALAXY | Mostly empty, still enormous | Billions of stars bound together | Ours is the Milky Way | The Andromeda galaxy, our nearest big neighbour, is heading toward the Milky Way at about 110 km per second.
PLANET | A "wanderer," to the ancient Greeks | It clears its own path around a star | Pluto lost this title in 2006 | The word comes from the Greek "planetes," meaning wanderer, because planets drift across the night sky.
METEOR | Gone in a flash | A space rock burning up in the air | Often called a shooting star | Most meteors come from specks no bigger than a grain of sand.
ECLIPSE | Something hides something else | Shadows cast between worlds | The Moon covers the Sun | Total solar eclipses work because the Sun is about 400 times wider than the Moon and also about 400 times farther away.
GRAVITY | It always brings you down | It keeps planets in their orbits | A falling apple supposedly inspired Newton | On the Moon, gravity is about one-sixth as strong as on Earth.
`,
  Ocean: `
TIDE | Comes and goes twice a day | Pulled by the Moon | High or low | The Bay of Fundy in Canada has the world's biggest tides, rising up to 16 metres.
REEF | A busy underwater city | Built by tiny animals | The Great Barrier one is off Australia | Coral reefs cover less than 1% of the ocean floor but support about a quarter of all marine species.
KELP | It grows in forests but is not a tree | A large brown seaweed | Sea otters wrap themselves in it to sleep | Giant kelp can grow about 60 cm in a single day.
SHARK | Older than trees | It has cartilage instead of bones | Great white, for one | Sharks have existed for over 400 million years, which is longer than trees have.
WHALE | A big singer of the deep | A mammal that breathes air | The blue one is the largest animal ever | A blue whale's heart can weigh around 180 kg.
CORAL | Looks like a plant, but isn't | Built by tiny polyps | Reefs are made of it | Coral gets its colours from algae living inside it. Stressed coral expels them and turns white, which is called bleaching.
OYSTER | The world is yours, they say | A shellfish that filters water | It can make a pearl | A single oyster can filter about 190 litres of water a day.
LAGOON | Calm, sheltered water | Cut off from the sea by a reef or sandbar | Venice sits in one | The word comes from the Italian "laguna," first used for the waters around Venice.
URCHIN | A street kid, in old slang | A spiny ball on the seabed | Sea ___ | A sea urchin chews with a five-part jaw called Aristotle's lantern.
DOLPHIN | A clever, playful swimmer | It finds food by echolocation | Flipper was one | Dolphins rest one half of the brain at a time so they can keep surfacing to breathe.
`,
  Kitchen: `
OVEN | A hot box | You bake in it | Preheat it to 180°C | The microwave oven was invented after engineer Percy Spencer noticed a chocolate bar melting in his pocket near radar equipment.
FORK | It has a few prongs | Also a split in the road | It sits beside the knife | Forks were once seen as scandalous in Europe. An 11th-century Byzantine princess in Venice was criticised for using one.
SINK | Also means to go under | It has a tap and a drain | Where dirty dishes pile up | The first kitchen-sink garbage disposal was invented in 1927 by architect John W. Hammes.
WHISK | Moves fast | Wire loops on a handle | It beats eggs | Copper bowls help whisked egg whites hold their shape, because copper stabilises the egg proteins.
LADLE | A very deep spoon | It serves soup | Long handle, big bowl | "Ladle" comes from Old English "hlædel," from a word meaning to load or draw water.
KNIFE | It has an edge | Used for cutting | Chef's ___ | The "k" in knife was pronounced until about the 1600s.
KETTLE | It whistles while it works | It boils water | The pot calls it black | In the UK, millions of kettles switched on during TV ad breaks cause power surges known as "TV pickup."
GRATER | Lots of tiny blades | It turns a block into shreds | Cheese's best friend | Homer's Iliad mentions grating goat's cheese into wine with a bronze grater.
TEAPOT | Short and stout, in the song | It has a handle and a spout | It brews a cuppa | The world's most valuable teapot, covered in diamonds and rubies, is valued at about $3 million.
SPATULA | Flat and flexible | It flips pancakes | It scrapes the bowl clean | The word comes from the Latin for a small flat blade, a diminutive of "spatha."
TOASTER | It pops up | It browns bread | It has two slots | Charles Strite patented the pop-up toaster in 1921.
`,
  Weather: `
RAIN | Falls without getting hurt | Water from clouds | Umbrellas keep it off | Raindrops aren't tear-shaped. Small ones are round and large ones flatten like burger buns.
HAIL | Also means to call a taxi | Balls of ice from storm clouds | It can dent cars | The largest hailstone recorded in the US fell in Vivian, South Dakota, in 2010. It was 20 cm across.
MIST | Light and damp | Thinner than fog | It sprays from a waterfall | Mist and fog differ only in visibility. If you can see farther than 1 km, it's mist.
CLOUD | Heavier than it looks | Floating water droplets | Cumulus or cirrus | An average fluffy cumulus cloud weighs about 500 tonnes.
STORM | Brewing trouble | Wind, rain and thunder | The calm before it | About 2,000 thunderstorms are happening around the world at any moment.
FROST | Morning sparkle | Ice crystals on cold surfaces | Jack ___ | Frost forms when water vapour turns straight into ice without becoming liquid first.
BREEZE | Gentle and pleasant | A light wind | To shoot it is to chat | Sea breezes blow inland on sunny days because land heats up faster than water.
SHOWER | Brief and wet | A short burst of rain | Also found in your bathroom | Rain showers fall from heaped cumulus clouds, which is why they start and stop so suddenly.
SQUALL | Sudden and fierce | An abrupt surge of wind | Sailors dread a white one | Forecasters call it a squall when wind jumps by at least 16 knots and stays above 22 knots for a minute or more.
THUNDER | Heard but not seen | The sound of lightning | Count the seconds after the flash | Count the seconds between the flash and the rumble, divide by 3, and you get the storm's distance in kilometres.
RAINBOW | An arc of hope | Sunlight split by raindrops | ROYGBIV | Every rainbow is really a full circle. From the ground, the horizon hides the bottom half.
`,
  Music: `
DRUM | You beat it | Sticks and a stretched skin | Kick, snare or bass | Drums made with alligator skin were played in Neolithic China over 7,000 years ago.
HARP | Angelic strings | It is plucked, not bowed | Ireland's national symbol | The harp is Ireland's national emblem and appears on its euro coins.
NOTE | Also a short message | A single musical sound | Do, re, mi | Orchestras usually tune to an A at 440 Hz, a standard agreed internationally in 1939.
PIANO | Black and white | It has hammers inside | 88 keys | "Piano" is short for "pianoforte," meaning soft-loud, because it could play both.
TEMPO | Speed matters | Measured in beats per minute | Allegro or adagio | Johann Maelzel patented the metronome in 1815, and Beethoven was one of the first composers to use its markings.
CHORD | Several at once | Notes played together | C major is one | A rock "power chord" uses only two different notes, so it is neither major nor minor.
GUITAR | Strummed | Usually six strings | Acoustic or electric | The guitar Kurt Cobain played on MTV Unplugged sold for about $6 million in 2020.
VIOLIN | A fiddle | Played with a bow | Stradivari made famous ones | Violin bows are traditionally strung with horsehair.
RHYTHM | Short on vowels | The pattern of the beat | I got ___ | This is one of the longest common English words with none of the vowels a, e, i, o or u.
TRUMPET | Brass and bold | It has three valves | Louis Armstrong played it | Two trumpets found in Tutankhamun's tomb are over 3,000 years old and can still be played.
HARMONY | Getting along | Notes that blend together | Barbershop quartets love it | Tight barbershop harmony can produce ringing overtones that sound like a fifth voice.
`,
  Wildlife: `
LION | A pride member | A big cat with a mane | King of the jungle | A lion's roar can be heard up to 8 km away.
WOLF | It howls | It hunts in packs | The ancestor of dogs | Wolves howl to rally and locate their pack. It has nothing to do with the Moon.
HARE | Not a rabbit | Long ears, long legs | It raced the tortoise | Unlike rabbits, hares are born with fur and open eyes.
TIGER | Striped | The largest wild cat | Bengal ___ | A tiger's skin is striped too, not just its fur.
ZEBRA | Black and white | An African relative of the horse | A London road crossing | No two zebras have exactly the same stripe pattern.
CAMEL | A desert traveller | Its humps store fat, not water | Dromedary or Bactrian | A thirsty camel can drink around 100 litres of water in about 10 to 15 minutes.
BEAVER | A busy builder | It gnaws through trees | It builds dams | Beaver teeth are orange because they contain iron, which makes them tougher.
BADGER | To pester someone | Striped black-and-white face | It lives in a sett | Some badger setts have been used by generations of badgers for over 100 years.
JAGUAR | A spotted swimmer | The big cat of the Americas | Also a car brand | Jaguars have the strongest bite for their size of any big cat, enough to crack turtle shells.
GIRAFFE | A tall order | Spotted and long-necked | It has as many neck bones as you | Giraffes have seven neck vertebrae, the same as humans, but each can be about 25 cm long.
PANTHER | Sleek and dark | Usually a black leopard or jaguar | A pink one stars in cartoons | A "black panther" isn't its own species. It's a leopard or jaguar with extra dark fur, and its spots still show up in sunlight.
`,
  Garden: `
SEED | A small beginning | You plant it in soil | An apple pip is one | A 2,000-year-old date palm seed from Masada, Israel, was sprouted in 2005.
SOIL | Dirt | Earthworms live in it | Potting ___ | A teaspoon of healthy soil holds more microbes than there are people on Earth.
HOSE | Snake-like | It carries water around the garden | Also old-fashioned stockings | Early fire hoses were made of leather and stitched together like shoes.
TULIP | A spring cup | It grows from a bulb | An icon of the Netherlands | During 1630s "tulip mania," a single rare Dutch bulb could sell for more than a house.
SPADE | Call it what it is | A digging tool | Also a card suit | The spade suit comes from the Italian "spade," meaning swords.
DAISY | Fresh as one | White petals, yellow centre | Its name means "day's eye" | The name comes from "day's eye," because the flower opens at dawn and closes at dusk.
TROWEL | Small but handy | A hand-held digger | It also spreads mortar | Shakespeare used "laid on with a trowel" to mean flattery spread too thick, in As You Like It.
ORCHID | An exotic bloom | A family of over 25,000 species | Vanilla comes from one | Vanilla flavouring comes from the seed pods of an orchid.
FLOWER | A bloom | Bees visit it | A rose or a lily | Many flowers have ultraviolet patterns, invisible to us, that guide bees to their nectar.
COMPOST | Rot with a purpose | Kitchen scraps turn into it | Gardeners call it black gold | A busy compost heap can heat up to 60°C or more from microbes at work.
BLOSSOM | A spring opening | Flowers on fruit trees | Cherry ___ | Japan tracks the "sakura front" every spring as cherry trees bloom from south to north.
`,
  Sports: `
GOAL | An aim | A net result | Scored in football | Goal nets were invented by John Brodie of Liverpool and first used in 1891.
PUCK | Also a mischievous sprite | A hard rubber disc | Hockey's version of a ball | NHL pucks are frozen before games so they bounce less on the ice.
GOLF | A course of action | Clubs and eighteen holes | A hole in one | Astronaut Alan Shepard hit golf balls on the Moon during Apollo 14 in 1971.
RUGBY | Named after a school | Oval ball and scrums | The All Blacks play it | The sport is named after Rugby School in England, where it developed in the 1800s.
RELAY | Pass it on | A team race with a baton | 4 × 100 metres | Sprint relay runners must hand over the baton within a 30-metre changeover zone.
SKATE | Glide | A blade under a boot | Ice or roller | The earliest known ice skates were made from animal bones in Finland about 4,000 to 5,000 years ago.
TENNIS | Here, love means nothing | Rackets and a net | Wimbledon | One theory says "love" for zero comes from the French "l'œuf," meaning egg, because of its shape.
HOCKEY | Ice or field | Sticks and a puck | The Stanley Cup | Since 1995, every member of the winning NHL team gets a day with the Stanley Cup.
SPRINT | Short and fast | An all-out run | 100 metres | Usain Bolt set the 100 m world record of 9.58 seconds in 2009.
ARCHERY | On target | Bows and arrows | Aim for the bullseye | In Olympic archery, the target is 70 metres away and its gold centre ring is just 12.2 cm wide.
CRICKET | Also a chirping insect | Bat, ball and wickets | Test matches last five days | A Test match can last five full days and still end in a draw.
`,
  Fruit: `
PEAR | Shapely | It grows on a tree, often Bartlett | A partridge sits in its tree | Pears ripen from the inside out, so check for softness near the stem.
PLUM | Desirable, as in a job | Purple and juicy | Dried, it's a prune | Prunes are simply dried plums. California growers got permission to rebrand them "dried plums" in 2000.
LIME | Green zest | Sailors ate it to fight scurvy | Smaller than a lemon | British sailors were nicknamed "limeys" because the navy gave them lime juice against scurvy.
MANGO | A tropical favourite | It has a large flat stone | India's national fruit | The mango is the national fruit of India, Pakistan and the Philippines.
LEMON | A sour sort | A yellow citrus | Makes a fizzy "-ade" | Lemons usually float in water while limes usually sink, because limes are denser.
PEACH | Fuzzy skin | Georgia's famous fruit | A nectarine's twin | A nectarine is a peach with a gene for smooth skin.
BANANA | It comes in bunches | Botanically, it's a berry | Yellow, and monkeys love it | Bananas are slightly radioactive because they contain potassium-40.
CHERRY | On top | Small, red, with a pit | Washington's tree, legend says | The story of young George Washington chopping down a cherry tree was invented by biographer Mason Weems.
PAPAYA | Tropical, with orange flesh | Full of black seeds | Also called pawpaw | Papaya contains papain, an enzyme used to tenderise meat.
APRICOT | Small and golden | Often eaten dried | A smaller cousin of the peach | Its Latin name, Prunus armeniaca, means "Armenian plum."
COCONUT | Hard to crack | It holds milk and water | Not really a nut | Coconuts can float across oceans for months and still sprout when they wash ashore.
`,
  Body: `
BONE | You pick one with someone | Part of the skeleton | Adults have 206 of them | Babies are born with around 300 bones. Many fuse together as they grow.
SKIN | A wrapping | Your largest organ | Thick or thin, it's in your hide | You shed around 30,000 to 40,000 skin cells every minute.
LUNG | A breath-taker | One of a pair in your chest | The left one is smaller | Your left lung is smaller than your right to make room for your heart.
HEART | A pumping champion | It has four chambers | A symbol of love | Your heart beats about 100,000 times a day.
BRAIN | The thinker | It burns about 20% of your energy | Grey matter | Your brain is about 2% of your body weight but uses about 20% of its energy.
LIVER | Also someone who lives | It can regrow itself | Your largest internal organ | The liver can grow back to full size even after most of it has been removed.
MUSCLE | Brawn | It contracts to move you | The biceps is one | By force, the strongest muscle is often said to be the masseter in your jaw.
KIDNEY | Bean-shaped | It filters your blood | You have two | Your kidneys filter about 180 litres of blood plasma every day.
TENDON | A connector | It joins muscle to bone | Achilles has a famous one | The Achilles tendon is the strongest tendon in the body.
STOMACH | Sometimes upset | It churns food with acid | Butterflies flutter in it | Your stomach replaces its lining every few days so it doesn't digest itself.
EYEBROW | Raise it to look sceptical | Hair above the eye | Arched or bushy | Eyebrows help channel sweat and rain away from your eyes.
`,
  Travel: `
TRIP | Also a stumble | A journey | Road ___ | The Pan-American Highway runs about 30,000 km from Alaska to Argentina, broken only by the Darién Gap.
VISA | Permission | A stamp in your passport | Also a card brand | The word comes from the Latin "charta visa," meaning paper that has been seen.
TAXI | Hail me | Yellow in New York | It has a meter | The taximeter was invented in Germany in 1891 by Wilhelm Bruhn.
HOTEL | A place to stay | Rooms, keys and a lobby | Room service | Japan's Nishiyama Onsen Keiunkan has been run by the same family since 705 AD.
TRAIN | It also means to teach | It runs on rails | Choo choo | A Japanese maglev train reached 603 km/h in 2015, a world record.
MOTEL | A roadside rest | Motor + hotel | You park by your door | The word was coined in 1925 at the Milestone Mo-Tel in San Luis Obispo, California.
TICKET | Admit one | You need it to board | Round-trip ___ | The first airline ticket was sold in 1914 for a flight across Tampa Bay, Florida.
CRUISE | Sail along easily | A holiday at sea | ___ ship | The largest cruise ships can carry more than 7,000 passengers.
BORDER | An edge | The line between countries | Customs and passport checks | The longest international border runs between Canada and the US, about 8,900 km.
LUGGAGE | Baggage | Checked or carry-on | Lost at the carousel | Bernard Sadow patented the wheeled suitcase in 1972.
AIRPORT | A terminal destination | Runways and gates | Heathrow or JFK | Hartsfield-Jackson Atlanta is often ranked the world's busiest airport by passengers.
`,
  Colours: `
BLUE | Sad, sometimes | The colour of a clear sky | A primary colour | Many ancient languages had no separate word for this colour. Homer called the sea "wine-dark."
TEAL | Also a duck | Blue-green | Named after a stripe on a bird's head | The colour is named after the Eurasian teal duck, which has a blue-green stripe on its head.
GOLD | First-place medal | A precious yellow | Chemical symbol Au | All the gold ever mined would fit in a cube about 22 metres on each side.
AMBER | The middle traffic light | A golden orange | Fossilised tree resin | Amber can preserve insects for tens of millions of years.
MAUVE | A pale purple | The first synthetic dye colour | Discovered by accident in 1856 | William Perkin was 18 when he accidentally made mauveine while trying to make quinine, starting a fashion craze.
OLIVE | A martini garnish | A muted yellow-green | Its branch means peace | Green and black olives can grow on the same tree. Black ones are simply riper.
PURPLE | Royal | Mix red and blue | Prince sang about its rain | Ancient Tyrian dye took around 10,000 sea snails to make one gram, so only royalty could afford it.
INDIGO | Between blue and violet | A colour in the rainbow | The dye for blue jeans | Isaac Newton added this colour to the rainbow partly so it would have seven colours, like a musical scale.
MAROON | To strand on an island | A brownish crimson | Also means to abandon | The name comes from the French "marron," meaning chestnut.
SCARLET | A letter of shame | A brilliant red | O'Hara's first name | The word first named a fine woollen cloth, which was often, but not always, dyed red.
CRIMSON | A deep red | Harvard's colour | Once made from crushed insects | Crimson dye was originally made from kermes insects. The word comes from the same root.
`,
  Books: `
PAGE | Turn it | One side of a sheet | Also a young servant | Proust's "In Search of Lost Time," at about 1.2 million words, is often listed as the longest novel.
PLOT | A scheme | The storyline | Also a patch of land | Writer Christopher Booker argued in 2004 that every story follows one of seven basic plots.
POEM | Verse | It might rhyme | A haiku is a short one | A traditional haiku has 17 syllables in a 5-7-5 pattern.
NOVEL | New, as an adjective | A long work of fiction | Chapter after chapter | "The Tale of Genji," written in Japan around 1010, is often called the world's first one.
PROSE | Not poetry | Ordinary written language | "Purple" means overwritten | The idea of "purple" overwriting goes back to the Roman poet Horace, who mocked showy "purple patches."
FABLE | Short, with a moral | Animals that talk | Aesop's speciality | Aesop's fables, like "The Tortoise and the Hare," are about 2,500 years old.
AUTHOR | A creator | Someone who writes books | The name on the cover | Agatha Christie is the best-selling novelist of all time, with over 2 billion copies sold.
SEQUEL | What comes next | Part two | A follow-up film or book | The word comes from the Latin "sequi," meaning to follow.
LEGEND | Also a map key | A traditional story | King Arthur's tale | On a map, the key is called this, from the Latin "legenda," meaning things to be read.
LIBRARY | Quiet, please | Books you can borrow | Return by the due date | The Library of Congress in Washington holds more than 170 million items.
CHAPTER | A new beginning | A section of a book | Numbered sections of a novel | The divisions in the Bible were added in the 1200s by Stephen Langton.
`,
  Landscapes: `
PEAK | Top form | A mountain's summit | Sneak ___ | Mount Everest's summit rises a few millimetres a year as tectonic plates keep colliding.
DUNE | Always shifting | A hill of sand | Frank Herbert's sci-fi epic | Some sand dunes "sing," booming loudly when sand avalanches down their slopes.
CAVE | Give in | A hollow in rock | Stalactites hang here | Vietnam's Son Doong, the largest known one, is big enough to hold a 40-storey building.
RIVER | It runs but never walks | Flowing fresh water | The Nile or the Amazon | The Amazon carries more water than the next seven largest rivers combined.
DELTA | A Greek letter | Where a river fans out into the sea | The Nile has a famous one | It's named after the Greek letter Δ, which the Nile's river mouth resembles.
CLIFF | A hanger, in films | A steep rock face | The white ones at Dover | The white cliffs of Dover are chalk made from the skeletons of tiny sea algae.
CANYON | A deep gap | Carved by a river | The Grand one is in Arizona | The oldest rocks at the bottom of the Grand Canyon are nearly 2 billion years old.
ISLAND | No man is one | Land surrounded by water | Greenland is the biggest | Greenland is the world's largest one that isn't a continent.
DESERT | To abandon | Very dry land | Antarctica counts as one | Antarctica is the world's largest one, because it gets so little precipitation.
VOLCANO | Explosive | A mountain that erupts | Vesuvius | Hawaii's Mauna Kea is taller than Everest when measured from its base on the ocean floor.
GLACIER | A slow river | A huge mass of moving ice | It carves out valleys | Ice sheets and glaciers hold about two-thirds of the world's fresh water.
`,
  Insects: `
MOTH | Drawn to the light | A butterfly's night-time cousin | Its larvae eat clothes | The first computer "bug" was a real moth found in a Harvard computer in 1947.
WASP | A narrow waist | It can sting again and again | A yellowjacket is one | Paper wasps build nests by chewing wood into pulp.
FLEA | A kind of market | A jumping parasite | It lives on cats and dogs | A flea can jump more than 100 times its own body length.
APHID | A tiny sap-sucker | Ants farm them for honeydew | Greenfly | Some aphids are born already pregnant.
MIDGE | Tiny but annoying | A small biting fly | Scotland's summer pest | Highland midges can gather in swarms of millions on still summer evenings.
LARVA | Not grown up yet | The insect stage after the egg | A caterpillar is one | Mayflies can spend a year or more in this stage but live only a day or so as adults.
BEETLE | Very common indeed | Hard wing covers | A ladybird is one | About one in four known animal species is one of these.
CICADA | A loud summer buzz | It spends years underground | Some emerge every 17 years | Some broods spend 17 years underground and then emerge in their millions at once.
MANTIS | A prayerful pose | A predator with folded forelegs | It can turn its head 180° | It is one of the only insects that can turn its head to look over its shoulder.
TERMITE | A wood eater | It builds giant mounds | The queen lays thousands of eggs a day | Termite mounds' natural ventilation inspired the design of the Eastgate Centre in Zimbabwe.
LADYBUG | Lucky and spotted | Red with black spots | It eats aphids | A single one can eat about 5,000 aphids in its lifetime.
`,
  Birds: `
CROW | To brag | A clever black bird | Scare___ | These birds can recognise individual human faces and remember them for years.
WREN | Tiny and loud | A small brown songbird | Jenny ___ | In European folklore, this tiny bird became "king of the birds" by hiding on an eagle's back to fly highest.
SWAN | Graceful | White and long-necked | The ugly duckling grew into one | In the UK, the monarch traditionally owns all unmarked mute swans on open water.
EAGLE | A soaring symbol | A large bird of prey | The bald one is on the US seal | These birds can spot prey about four to five times farther away than humans can.
ROBIN | Batman's sidekick | A red-breasted bird | The early riser that gets the worm | American and European robins aren't closely related. Settlers named the American bird after the European one.
HERON | A patient wader | Long legs, spears fish | Grey ___ | Some green herons drop bits of bread or bugs on the water as bait to lure fish.
PARROT | It repeats after you | A colourful talker | A pirate's shoulder pet | Some can live for more than 80 years.
FALCON | The fastest dive | A swift bird of prey | Peregrine ___ | A diving peregrine can top 320 km/h, faster than any other animal.
PIGEON | A city dweller | It carried messages in wartime | Homing ___ | One named Cher Ami delivered a message that saved nearly 200 US soldiers in World War I.
PENGUIN | A formal dresser | A flightless swimmer | Emperor ___ | Emperor penguins can dive more than 500 metres deep.
PELICAN | A big mouth | It has a throat pouch | It scoops up fish | A brown pelican's pouch can hold about three times more than its stomach.
`,
  Bakery: `
LOAF | Lazy about | A shape of bread | Sliced bread comes in one | Pre-sliced bread was first sold in 1928 in Chillicothe, Missouri.
TART | A sharp taste | Pastry with an open top | The Queen of Hearts made some | Pop-Tarts were launched in 1964.
ROLL | To tumble | A small round bread | Dinner ___ | The croissant descends from the Austrian kipferl, a crescent-shaped one.
BAGEL | It has a hole | Boiled, then baked | With lox and cream cheese | Boiling before baking is what gives these their chewy, shiny crust.
SCONE | Its pronunciation starts arguments | A British teatime bake | Served with clotted cream and jam | Devon and Cornwall disagree on whether the cream or the jam goes on first.
YEAST | A living rise | A fungus that ferments | It makes dough rise | It's a single-celled fungus, and a single gram can hold billions of cells.
MUFFIN | The top is the best part | A cup-shaped bake | Blueberry ___ | "Muffin top" was added to the Oxford English Dictionary in 2011.
COOKIE | A smart one, they say | A sweet baked treat | Chocolate chip ___ | Ruth Wakefield created the chocolate chip version around 1938.
PASTRY | Flaky | Butter and flour dough | Puff or shortcrust | Classic puff pastry is folded so many times it can have over 700 thin layers.
PRETZEL | Twisted | A knotted, salty bread | Soft or crunchy | Legend says monks invented it, shaping the dough like arms crossed in prayer.
BISCUIT | Its name means "twice-cooked" | A cookie, in the UK | Dunk it in tea | The word comes from the Latin "bis coctus," meaning twice-cooked.
`,
  Technology: `
CODE | Secret writing | Programmers write it | Morse ___ | Ada Lovelace is often called the first computer programmer, for work she published in 1843.
BYTE | Sounds like a nibble | Eight bits | Kilo-, mega-, giga- | Half of one (4 bits) is jokingly called a "nibble."
CHIP | Off the old block | A silicon circuit | Micro___ | Modern processors can contain more than 100 billion transistors on a single one.
PIXEL | A picture element | A tiny dot on a screen | Cameras count them in millions | The word is short for "picture element."
ROBOT | A mechanical worker | From a Czech word | R2-D2 is one | The word comes from the Czech "robota," meaning forced labour, and first appeared in a 1920 play.
LASER | A focused beam | It's an acronym | Cats chase its red dot | It stands for Light Amplification by Stimulated Emission of Radiation.
SCREEN | It shows or hides | A display surface | Touch___ | E.A. Johnson invented the touchscreen in England in the 1960s.
BINARY | Only two options | Zeros and ones | Base 2 | Gottfried Leibniz described modern binary numbers in 1703.
TABLET | Also a pill | A flat touchscreen computer | Ancient ones were made of clay | Sumerians wrote on clay ones more than 5,000 years ago.
NETWORK | Connections | Linked computers | Social ___ | ARPANET, the internet's ancestor, sent its first message in 1969: "LO." It crashed before finishing "LOGIN."
BATTERY | A charge holder | It stores energy | AA or lithium-ion | Alessandro Volta built the first true one in 1800, which is where the word "volt" comes from.
`,
  Winter: `
SNOW | Falls softly | Made of ice crystals | You can build a man from it | Snowflakes form six-sided patterns because of how water molecules bond as they freeze.
SLED | A downhill ride | Pulled by dogs or reindeer | A toboggan | The Iditarod race covers about 1,600 km across Alaska.
MITT | Good for catching | A fingerless glove | Oven ___ | These keep hands warmer than gloves because the fingers share their heat.
IGLOO | A cold house | Built from blocks of snow | An Inuit shelter | Inside, it can be 20°C or more warmer than outside, heated by body warmth alone.
SCARF | A wrap-around | A neck warmer | Also means to eat greedily | Roman soldiers wore cloths called "sudaria" around their necks, an early version.
COCOA | A warm cup | A chocolate drink | It comes from a bean | The Aztecs used cacao beans as money.
ICICLE | A hanging point | A frozen drip | It hangs from the roof | Most have ripples spaced about 1 cm apart, a pattern physicists have studied for decades.
SLEIGH | Jingle bells | A horse-drawn snow carriage | Santa's ride | An 1821 poem was the first to give Santa a reindeer-drawn one, two years before "A Visit from St. Nicholas."
FREEZE | Stop right there | Turn to ice | Brain ___ | Brain freeze is caused by blood vessels in the roof of your mouth reacting to sudden cold.
SNOWMAN | A melting man | He has a carrot nose | Frosty | A picture of one appears in a book margin from 1380, the oldest known image.
BLANKET | A cover-all | It goes on a bed | Security ___ | Legend credits a Flemish weaver called Thomas Blanket, but the word comes from Old French "blanchet," white wool.
`,
  Pirates: `
MAST | A tall pole | It holds up the sails | The crow's nest sits on top | One theory says the crow's nest is named after crows sailors released to find land.
LOOT | Spoils | Stolen treasure | A bag of ___ | The word comes from the Hindi "lūṭ," meaning plunder.
HOOK | The catchy part of a song | A curved piece of metal | Captain ___ | Captain Hook first appeared in J.M. Barrie's 1904 play "Peter Pan."
PLANK | An exercise pose | A long board of wood | Walk it | Walking the plank is mostly a myth. There are very few recorded cases.
SWORD | The pen is mightier than it | A bladed weapon | A cutlass is one | Pirates favoured short cutlasses because they were easy to swing in cramped spaces.
CHEST | Get it off yours | A treasure box | A pirate buries it | Very few pirates actually buried treasure. Captain Kidd is one of the rare documented cases.
ANCHOR | It keeps you grounded | A heavy hook for ships | Also a news presenter | "Anchors aweigh" means the anchor has just lifted clear of the seabed.
CANNON | Boom! | It fires iron balls | A ship's broadside | A "loose cannon" was originally a cannon that broke free on a rolling ship's deck.
RUDDER | It steers from behind | A flat blade at the stern | The helm turns it | The sternpost version was invented in China around the 1st century AD.
COMPASS | It points the way | A magnetic needle | North, south, east, west | Chinese inventors used magnetic lodestone "south-pointers" over 2,000 years ago.
GALLEON | A big ship of old | A Spanish sailing ship | It carried gold from the Americas | The San José sank in 1708 carrying treasure now estimated to be worth billions of dollars.
`,
  Prehistoric: `
TUSK | A very long tooth | Made of ivory | Mammoths had curved ones | An elephant's are actually overgrown incisor teeth.
CLAW | A grasp | A sharp, curved nail | Raptors had sickle-shaped ones | Velociraptor had a large sickle-shaped one on each foot.
FERN | Older than dinosaurs | A plant that spreads by spores | Its fronds unfurl | These plants appeared about 360 million years ago, long before flowers.
SKULL | A head case | Bony case for the brain | On a pirate flag | The skull of "Sue," the famous T. rex, is about 1.4 metres long.
EPOCH | Era-defining | A span of geological time | The Pleistocene is one | We're officially still in the Holocene, which began about 11,700 years ago.
SPEAR | Pointed | Thrown by early hunters | A lance | Wooden ones found at Schöningen, Germany, are hundreds of thousands of years old.
FOSSIL | An old-timer | Preserved in rock | Paleontologists dig them up | They can preserve footprints, eggs and even dung, which is called coprolite.
RAPTOR | Also a bird of prey | A swift predatory dinosaur | Jurassic Park's clever hunters | Real velociraptors were about the size of a turkey and had feathers.
CRATER | An impact site | A bowl-shaped hole | Chicxulub is a famous one | The Chicxulub crater in Mexico, about 180 km wide, marks the asteroid strike that ended the dinosaurs.
MAMMOTH | Huge | A woolly Ice Age elephant | Lived until about 4,000 years ago | Woolly mammoths still lived on Wrangel Island when the Great Pyramid of Giza was being built.
EXTINCT | Gone for good | No living members left | Like the dodo | More than 99% of all species that have ever lived are now extinct.
`,
  Spooky: `
MASK | Hide your face | Worn with a costume | A masquerade | Ancient Greek actors wore exaggerated ones so huge audiences could read their characters.
FANG | Sharp | A long, pointed tooth | A vampire's feature | Bram Stoker's 1897 novel "Dracula" helped make vampire teeth famous.
TOMB | A grave matter | A burial chamber | Tutankhamun's was found in 1922 | Tutankhamun's held more than 5,000 objects.
GHOST | Vanishes without a trace | A spirit of the dead | Boo! | "Ghosting," vanishing from someone's life without a word, entered major dictionaries in the 2010s.
WITCH | A spellbinder | She wears a pointy hat | She rides a broomstick | Halloween grew out of Samhain, a Celtic festival when the spirit world was thought to be close.
BROOM | A clean sweep | Bristles on a stick | A witch's transport | "A new broom sweeps clean" has been an English proverb since at least 1546.
ZOMBIE | The walking dead | It shuffles and moans | It wants brains | The word comes from Haitian folklore, possibly from a West African word for spirit.
POTION | Brewed magic | A magical drink | A love ___ | "Potion" and "poison" come from the same Latin word, "potio," meaning a drink.
SPIDER | A web designer | Eight legs | It spins silk | Weight for weight, its silk is stronger than steel.
PUMPKIN | A carved face | An orange squash | A jack-o'-lantern | The first jack-o'-lanterns in Ireland were carved from turnips.
VAMPIRE | A night biter | It drinks blood | Count Dracula | Vampire bats really do drink blood, about a tablespoon a night.
`,
  Café: `
BREW | Make it steep | Make a hot drink | Home-___ beer | Cold-brew coffee steeps in cold water for 12 to 24 hours.
BEAN | Spill these to tell a secret | A coffee seed | Jelly ___ | Coffee "beans" are really the seeds of a cherry-like fruit.
CHAI | Spiced up | Indian spiced milk tea | The Hindi word for tea | Ordering a "chai tea" means asking for "tea tea."
LATTE | Italian for "milk" | Espresso plus steamed milk | Art is drawn on top | Order one by its short name in Italy and you may just get a glass of milk.
MOCHA | Chocolatey coffee | Named after a port in Yemen | Café ___ | It's named after the Yemeni port of Mokha, once a busy coffee-trading hub.
DECAF | Without the buzz | Coffee with caffeine removed | Sanka was an early brand | It isn't caffeine-free. A cup still has about 2 to 15 mg of caffeine.
SAUCER | A flying one is a UFO | A small plate under a cup | Cup and ___ | People once poured hot tea into these to cool it before sipping.
FILTER | It strains | A paper cone for coffee | A photo effect on social media | Melitta Bentz invented the paper coffee version in 1908 using her son's blotting paper.
CARAFE | A pitcher | A glass coffee jug | Also used for house wine | The word reached English via Italian "caraffa," probably from the Arabic "gharrāf," a drinking vessel.
BARISTA | Behind the bar | A coffee artist | Pulls espresso shots | In Italian, the word simply means bartender.
GRINDER | The daily ___ | It crushes beans | Burr or blade | Burr types crush beans more evenly than blade types, giving a more consistent brew.
`,
  Medieval: `
MOAT | Keep away | A ditch, often filled with water | It surrounds a castle | Many castle moats were actually dry ditches.
KEEP | Hold on to | A castle's strongest tower | Also means to retain | The White Tower at the Tower of London is one, built for William the Conqueror.
KING | He rules | He wears a crown | Chess piece in check | In chess, this piece can move only one square at a time.
JOUST | A friendly fight | Knights on horseback | With lances | It is the official state sport of Maryland.
CROWN | Top it off | Royal headwear | Also a cap for a tooth | Britain's Imperial State Crown is set with more than 2,800 diamonds.
SIEGE | Surround and wait | A military blockade | A castle under ___ | The siege of Candia, in Crete, lasted 21 years, from 1648 to 1669.
KNIGHT | Starts with a silent letter | An armoured horseman | Sir | In chess, it is the only piece that can jump over others.
DRAGON | A fire-breather | A mythical reptile | Wales has one on its flag | The Komodo one, from Indonesia, is the world's largest living lizard.
SHIELD | A protector | It blocks blows | A coat of arms is painted on it | Heraldry began partly so knights in full armour could be recognised by theirs.
KINGDOM | A realm | Ruled by a monarch | The animal ___ | The UK's full name is the United Kingdom of Great Britain and Northern Ireland.
DUNGEON | Deep trouble | A castle prison | ___s & Dragons | It comes from the French "donjon," which originally meant the castle keep, not a prison.
`,
  Camping: `
TENT | A pop-up home | A fabric shelter | Pitch it | Some of the earliest shelters of this kind were built from mammoth bones and hides.
HIKE | A long walk | A trek along a trail | Also a price rise | Most people who walk the whole 3,500 km Appalachian Trail take five to seven months.
LAKE | A body of water | Fresh water, mostly still | Baikal is the deepest | Lake Baikal in Siberia holds about a fifth of the world's unfrozen surface fresh water.
CANOE | Paddle along | An open, narrow boat | Birchbark ___ | The oldest known boat, the Pesse canoe from the Netherlands, is about 10,000 years old.
KAYAK | It reads the same both ways | A closed-deck paddle boat | An Inuit invention | It's a palindrome, and comes from the Inuit word "qajaq."
TRAIL | Follow it | A path through nature | Hiking ___ | The Pacific Crest Trail runs about 4,265 km from Mexico to Canada.
FOREST | You can't see it for the trees | Woodland | Amazon rain___ | Forests cover about 31% of Earth's land.
RANGER | A park protector | A forest guardian | The Lone ___ | The US National Park Service was created in 1916.
SUMMIT | A top-level meeting | The highest point | You reach it after a climb | Everest's summit has about one-third of the oxygen available at sea level.
HAMMOCK | A swinging bed | Hung between two trees | From a Taíno word | The word comes from the Taíno "hamaka," via Spanish.
LANTERN | A portable light | A lamp with glass sides | Jack-o'-___ | China's Lantern Festival marks the end of the New Year celebrations.
`,
  Jobs: `
CHEF | Head of the kitchen | Wears a tall white hat | From the French for "chief" | Legend says the 100 pleats in a toque stand for 100 ways to cook an egg.
POET | A rhymer | Someone who writes verse | Shakespeare, for one | The UK has had an official Laureate since 1668, starting with John Dryden.
MONK | The quiet type | Lives in a monastery | Takes vows | Trappist monks brew some of the world's most acclaimed beers.
PILOT | A test episode | Flies planes | The captain in the cockpit | Many airlines have the captain and first officer eat different meals in case one makes them ill.
JUDGE | Don't do it by the cover | A court's decision-maker | Bangs a gavel | In some English courts, judges still wear wigs, a custom from the 1600s.
NURSE | Cares for patients | A hospital ward worker | Florence Nightingale | Florence Nightingale was also a pioneering statistician who invented a kind of pie chart.
BARBER | A cut-up | Men's haircuts | A striped pole | The red-and-white pole recalls when these workers also did bloodletting.
TAILOR | Custom-fit | Makes and alters clothes | Savile Row | London's Savile Row has been famous for bespoke suits since the 1800s.
FARMER | Grows food | Works the land | Old MacDonald | Farming began about 12,000 years ago in the Fertile Crescent.
DENTIST | A drill sergeant? | A tooth doctor | Open wide | People in Mehrgarh, in today's Pakistan, were drilling teeth about 9,000 years ago.
PLUMBER | A pipe fixer | From the Latin for lead | Mario's day job | The word comes from the Latin "plumbum," lead, because pipes were once made of it.
`,
  Clothing: `
SOCK | Footwear | Pairs often go missing | Knock someone's ___s off | The oldest surviving ones, from ancient Egypt, have a split toe for wearing with sandals.
BELT | It holds things up | A strap at the waist | Seat ___ | Judo founder Kanō Jigorō introduced coloured belt ranks in the 1880s.
SILK | Smooth | It comes from cocoons | A road joining East and West | China kept the method for making it a closely guarded secret for thousands of years.
JEANS | A blue staple | Denim trousers | Levi Strauss sold them | Levi Strauss and Jacob Davis patented riveted denim work trousers in 1873.
GLOVE | It fits like one | A hand covering | Boxing ___ | Baseball players didn't routinely wear them until the 1870s.
APRON | Tie the strings | It protects clothes while cooking | Also the stage in front of the curtain | "A napron" became "an apron" when people misheard where the word began.
TUXEDO | Black tie | A formal dinner suit | Named after a New York town | It's named after Tuxedo Park, New York.
ZIPPER | It fixes your fly | Interlocking metal teeth | Zip it | B.F. Goodrich named it in 1923, using it on rubber boots.
BUTTON | Cute as one | A fastener through a hole | Belly ___ | Men's shirts button on the right and women's on the left, possibly because servants dressed wealthy women.
SWEATER | A warm knit | A pullover | A jumper in the UK | The name first described woollen tops athletes wore to sweat off weight.
SLIPPER | An indoor shoe | Cinderella lost one | A fluffy house shoe | In Charles Perrault's 1697 version of Cinderella, the one she loses is made of glass.
`,
  Science: `
ATOM | Tiny | Protons, neutrons, electrons | Greek for "uncuttable" | It's mostly empty space. If the nucleus were a marble, the whole thing would be the size of a stadium.
GENE | Sounds like jeans | A segment of DNA | Inherited instructions | Humans have about 20,000 protein-coding genes, fewer than a grape vine.
ACID | Sour stuff | pH below 7 | Lemon juice is one | Your stomach's has a pH of about 1.5 to 3.5.
PRISM | It splits light | A triangular block of glass | On a Pink Floyd album cover | Newton used one in 1666 to show that white light is a mix of colours.
FLASK | A hip one holds a drink | A narrow-necked lab container | Erlenmeyer ___ | Emil Erlenmeyer designed his conical one in 1860.
QUARK | Borrowed from a novel | A particle inside protons | Up, down, strange | Physicist Murray Gell-Mann took the name from James Joyce's "Finnegans Wake."
MAGNET | Attractive | It has north and south poles | A fridge decoration | Earth is a giant one, and its magnetic poles have flipped many times.
OXYGEN | The breath of life | O on the periodic table | Element number 8 | It makes up about 21% of the air but about 65% of your body mass.
BEAKER | A lab cup | A glass vessel with a spout | The Muppets' lab assistant | The Neolithic "Bell Beaker" culture is named after its distinctive drinking-cup pottery.
NEUTRON | A neutral party | An uncharged particle | Discovered by Chadwick in 1932 | A teaspoon of neutron star would weigh around a billion tonnes.
ELEMENT | In your ___ | A pure substance on the periodic table | Hydrogen is number one | There are 118 confirmed ones. The newest four were named in 2016.
`,
  Vegetables: `
KALE | A trendy green | A curly-leafed cabbage relative | A smoothie staple | Kale, broccoli, cabbage and cauliflower are all the same species, Brassica oleracea.
LEEK | Sounds like a drip | A mild onion relative | An emblem of Wales | Legend says Welsh soldiers wore them in their hats to tell friend from foe.
OKRA | Lady's fingers | Green, slimy pods | Thickens gumbo | It's called "lady's fingers" in many countries.
ONION | Layered | It makes you cry | A shallot's cousin | Cutting one releases a gas that reaches your eyes and makes them water.
CHARD | Swiss ___ | A leafy green with colourful stems | A relative of beetroot | Swiss chard isn't from Switzerland. It comes from the Mediterranean.
GOURD | Out of your ___ | A hard-shelled squash relative | Dried, it's used as a bowl | Bottle gourds were among the first plants humans domesticated, grown as containers.
CARROT | Dangled as a reward | An orange root | A rabbit's favourite | Early carrots were purple and yellow. Orange ones came later.
POTATO | Couch ___ | A starchy tuber | Mashed or fried | They were the first vegetable grown in space, in 1995.
TOMATO | Fruit or veg? | Red and juicy | The base of ketchup | In 1893 the US Supreme Court ruled them vegetables for tax purposes.
SPINACH | Popeye's power | An iron-rich leaf | A leafy green vegetable | Popeye cartoons are often credited with boosting US sales of it by a third in the 1930s.
CABBAGE | A head case | A round, leafy vegetable | The base of sauerkraut | Sauerkraut, made from it, helped Captain Cook's crew avoid scurvy.
`,
  Games: `
DICE | Roll them | Six-sided cubes | Snake eyes | Opposite faces of a standard die always add up to seven.
KITE | Go fly one | It flies on a string | Ben Franklin's experiment | They were invented in China over 2,000 years ago.
DOLL | Dressed up | A toy figure | Barbie is one | Barbie was launched at the New York Toy Fair in 1959.
CHESS | Check this out | Kings and queens on 64 squares | Checkmate | There are more possible games of it than atoms in the observable universe.
BINGO | That's it! | Numbers called, cards marked | Eyes down | It was once called "beano," because players marked their cards with beans.
TOKEN | A small sign of something | A game piece or coin substitute | Monopoly's top hat | Monopoly retired its iron piece in 2013 and replaced it with a cat.
PUZZLE | It baffles | A problem to solve | Like this game! | John Spilsbury made the first jigsaw around 1760, a map for teaching geography.
DOMINO | It falls in line | A spotted tile | A chain-reaction effect | The record toppling, in 2009, used about 4.5 million of them.
MARBLE | Lose all of them and you're mad | A small glass ball | Also stone for statues | Michelangelo's David was carved from a single block of it.
BALLOON | Pop goes the… | An inflatable toy | Hot-air ___ | Michael Faraday made the first rubber ones in 1824 for his experiments.
PINBALL | A flipper game | An arcade machine with a steel ball | Tilt! | New York City banned it from 1942 to 1976 as a form of gambling.
`,
  Herbs: `
MINT | Fresh | A herb for tea and toothpaste | Also where coins are made | It feels cool because menthol triggers your cold-sensing nerves.
SAGE | A wise person | A grey-green herb | Paired with onion in stuffing | Its Latin name, Salvia, comes from "salvere," meaning to heal.
DILL | A pickle partner | A feathery herb | Its seeds and fronds are both used | It's listed in the Ebers Papyrus, an Egyptian medical text from about 1550 BC.
BASIL | A royal herb, by name | The heart of pesto | A sweet Italian herb | Its name comes from the Greek "basilikon," meaning royal.
THYME | Sounds like a clock word | A tiny-leafed herb | Parsley, sage, rosemary and ___ | Ancient Egyptians used it in embalming.
CUMIN | Earthy | A key spice in curry and chilli | Seeds from a parsley relative | In medieval Europe it was valuable enough to be accepted as rent.
GINGER | A redhead's nickname | A spicy knobbly root | ___bread man | It's actually a rhizome, an underground stem, not a root.
NUTMEG | A football trick through the legs | A warm spice for eggnog | Seed of an Indonesian tree | In 1667 the Dutch let England keep Manhattan, partly to secure Run, a tiny nutmeg island.
PEPPER | Hot or sweet | Salt's shaker partner | Ground from little black corns | Peppercorns were so valuable they were used as currency and called "black gold."
`,
  Transport: `
BIKE | Two wheels | Powered by pedals | Push ___ | There are more than a billion bicycles in the world.
TRAM | Rails through the streets | A streetcar | Melbourne has the largest network | Melbourne, Australia, has the largest urban tram network in the world.
CART | Before the horse? | A wheeled push vehicle | Shopping ___ | Sylvan Goldman invented the shopping version in Oklahoma in 1937.
FERRY | A crossing carrier | A boat for people and cars | The Staten Island ___ | The Staten Island Ferry in New York is free to ride.
YACHT | Its "ch" is silent | A luxury sailing boat | The America's Cup | The word comes from the Dutch "jacht," a fast hunting ship.
BARGE | To push in rudely | A flat-bottomed cargo boat | Seen on canals | One large river barge can carry about as much cargo as 60 to 70 trucks.
ROCKET | To shoot up fast | It launches into space | The Saturn V | The Saturn V that sent astronauts to the Moon stood about 110 metres tall.
SUBWAY | An underground ride | Metro or Tube | The New York ___ | London's Underground, opened in 1863, is the world's oldest metro.
GLIDER | Floats on air | An aircraft without an engine | A sugar ___ is a possum | They can stay aloft for hours by riding rising warm air called thermals.
`,
  Feelings: `
HOPE | It springs eternal | An optimistic wish | The last thing left in Pandora's box | In the Greek myth, it was the only thing left in Pandora's jar after the evils escaped.
GLEE | Joyful | Delight | A TV show about a show choir | Glee clubs began in 18th-century England, where men met to sing short part-songs called glees.
ENVY | Green with it | Wanting what others have | One of the seven deadly sins | Shakespeare called jealousy "the green-eyed monster" in Othello.
PRIDE | Lions have one | Self-respect | It comes before a fall | A group of lions is called this.
BLISS | Ignorance is it | Perfect happiness | Wedded ___ | "Ignorance is bliss" comes from a 1742 poem by Thomas Gray.
ANGER | Seeing red | Strong displeasure | ___ management | It raises your heart rate and blood pressure within seconds.
WONDER | The world has seven | Awe and amazement | ___ Woman | The Great Pyramid of Giza is the only one of the Seven Wonders of the Ancient World still standing.
RELIEF | Phew! | A weight off your shoulders | Also a raised sculpture | Scientists think sighing helps reset your breathing and keeps your lungs working well.
SORROW | Parting is sweet ___ | Deep sadness | Drown it | "Parting is such sweet sorrow" is from Romeo and Juliet.
`,
  City: `
PARK | Leave the car | Green space in a city | Central ___ | New York's Central Park is bigger than the country of Monaco.
LOFT | Upper storey | A converted warehouse home | An attic room | Loft living took off when artists moved into old factories in 1960s SoHo, New York.
MALL | Shop till you drop | An indoor shopping centre | The National ___ in Washington | The first one was a London promenade where people played "pall-mall," a croquet-like game.
PLAZA | An open square | Spanish for a public space | Town ___ | Mexico City's Zócalo is one of the largest city squares in the world.
ALLEY | A narrow lane | A back street | Bowling ___ | Diagon Alley's name in Harry Potter is a pun on "diagonally."
TOWER | Sky-high | A tall structure | Paris has the Eiffel one | The Eiffel Tower can grow about 15 cm taller in summer as the iron expands.
BRIDGE | Spans a gap | It crosses a river | Golden Gate | San Francisco's Golden Gate Bridge is painted a colour called International Orange.
MUSEUM | A keeper of the past | A building of exhibits | The Louvre | The Louvre in Paris is the world's most visited, with about 9 million visitors a year.
AVENUE | A way forward | A wide city street | Fifth ___ | In Manhattan, avenues run north-south and streets run east-west.
`,
  Desserts: `
CAKE | A piece of it is easy | Sweet, baked layers | Birthday ___ | Birthday candles may trace back to ancient Greeks offering glowing cakes to the moon goddess Artemis.
FLAN | A wobbly dessert | Custard with caramel | Crème caramel's cousin | It dates back to Roman times, when it was often savoury.
MALT | Germinated grain | A milkshake flavour | Used to make whisky | The Horlick brothers patented malted milk powder in 1883.
FUDGE | Dodge the truth | A soft sugary sweet | Oh, ___! | One story says it was invented in the 1880s when a batch of caramels was "fudged," or botched.
HONEY | Sweetheart | Made by bees | It never spoils | Archaeologists have found pots of it, still edible, in ancient Egyptian tombs.
WAFER | Thin as one | A crisp, light biscuit | Layers in an ice-cream sandwich | They date back to medieval Europe, where they were cooked between hot iron plates.
TOFFEE | A sticky situation | Hard caramelised sugar | Sticky ___ pudding | It's made by heating sugar and butter to about 150°C, the "hard crack" stage.
SUNDAE | A dessert for a day off? | Ice cream with toppings | A cherry on top | One story says it was invented to get around laws against selling soda on Sundays.
GELATO | A frozen Italian treat | Denser than ice cream | Served with a flat spade | It has less air whipped into it than ice cream, which makes it denser.
SORBET | A dairy-free chill | Frozen fruit ice | A palate cleanser | It's often served between courses of a formal meal to cleanse the palate.
`,
};
