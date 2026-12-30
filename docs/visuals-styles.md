# Visual styles

These are the 241 styles of `@kieranklaassen/kkfonie-studio/visuals`, by group. Use the id with `addVisual(set, id)` or `setVisualKind`. Each style has two variations, a (0) and b (1). How to use them is in [visuals.md](./visuals.md).

`VISUAL_STYLES` has each style's full description (`what`) and what in the music it follows (`follows`). `visualStyle(id)` finds one. The shader is `src/visuals/shaders/<id>.glsl`. An id is saved in pieces, so it is never renamed and never given another picture.

## Dots

| Id                | Name            | a               | b                  | What it draws                                            |
| ----------------- | --------------- | --------------- | ------------------ | -------------------------------------------------------- |
| `dot-screen`      | Dot screen      | Flat            | Staggered, glowing | The piece as a flat wall of dots                         |
| `dot-wall`        | Dot wall        | Facing          | Along the wall     | The piece as glass bulbs on a wall over a wet floor      |
| `dot-land`        | Dot land        | Plain           | Twin plains        | A plain of lamps on stems, flown over toward the horizon |
| `dot-globe`       | Dot globe       | Globe           | Dome               | The piece in lamps round a turning globe                 |
| `dot-tunnel`      | Dot tunnel      | Round           | Square duct        | A flight down a tunnel lined with the piece in lamps     |
| `dot-lattice`     | Dot lattice     | Points          | Rods               | A flight through a lattice of lamps in fog               |
| `pin-relief`      | Pin relief      | Ivory pins      | Glass beads        | The piece pressed into a bed of pins in low light        |
| `press`           | Press           | One screen      | Three plates       | A slow liquid body printed in dots                       |
| `melt`            | Melt            | Mercury table   | Wax wall           | Beads of liquid metal on a dark table                    |
| `moire`           | Moire           | Dot sheets      | Ring sheets        | Three sheets of fine dots crossing in the dark           |
| `sunflower`       | Sunflower       | Seed dome       | Funnel             | The piece as the seeds of a sunflower head               |
| `ripples`         | Ripples         | Sea of dots     | Rain pond          | A sea of dots at night with rings spreading              |
| `bead-curtain`    | Bead curtain    | Hanging         | Falling            | Rows of hanging glass beads, one string per band         |
| `sand-figures`    | Sand figures    | Brass plate     | Water drum         | Sand on a brass plate shaken into figures                |
| `soft-city`       | Soft city       | Avenue          | Rain on glass      | A wet avenue at dusk, out of focus                       |
| `urchins`         | Urchin shells   | On sand         | Lit inside         | Five sea-urchin shells on pale sand                      |
| `dabs`            | Dabs            | Quay            | Orchard            | A harbour painted in small dabs of colour                |
| `seed-heads`      | Seed heads      | Clock           | In the wind        | A dandelion clock against the low sun                    |
| `star-wheel`      | Star wheel      | Spiral          | Pole trails        | A galaxy seen at a slant                                 |
| `bubble-raft`     | Bubble raft     | From above      | Low window         | Thousands of soap bubbles on water, from above           |
| `three-inks`      | Three inks      | Fruit and moons | Far coast          | A poster in three inks, slightly out of register         |
| `lake-ice`        | Lake ice        | Bubble stacks   | Skate marks        | Lake ice with frozen bubbles, looked down into           |
| `ball-stairs`     | Ball stairs     | Slow flood      | Swimming bath      | A flood of balls coming down a white staircase           |
| `beaded-rings`    | Beaded rings    | In the weave    | Coming through     | Inside a weave of beaded rings                           |
| `row-of-weights`  | Row of weights  | Down the aisle  | Lamps on cords     | Brass balls swinging in a long white hall                |
| `living-skin`     | Living skin     | Near flank      | Over gravel        | A cuttlefish's flank, very near                          |
| `grain-yard`      | Grain yard      | Drying mats     | Winnowing          | A mud roof with mats of grain and chillies in the sun    |
| `button-sea`      | Button sea      | Sewn night      | Spilled tin        | A night sea sewn on blue felt                            |
| `umbrella-square` | Umbrella square | Morning rain    | Lit from shops     | Black umbrellas crossing a wet square, from a balcony    |
| `night-landing`   | Night landing   | Window seat     | Squid boats        | Towns at night from a descending aeroplane               |
| `coral-spawn`     | Spawning night  | On the reef     | Morning slick      | Coral letting go beads under moonlit water               |
| `long-dancer`     | Long dancer     | Silk on poles   | Lamp spine         | A long cloth body carried on poles down a street         |
| `flung-iron`      | Flung iron      | Town wall       | Dripping roof      | Molten iron flung at a town wall on a winter night       |
| `roost-rings`     | Roost rings     | First light     | Rain band          | Rings of birds leaving their roost over a relief map     |
| `fizz`            | Fizz            | Noon table      | Glass floor        | A glass of sparkling water in hard sun                   |
| `juggled`         | Juggled         | Behind the wall | Night fountain     | Juggled balls rising over a whitewashed wall             |
| `ring-rubble`     | Planet's ring   | Among lumps     | Combed lane        | Lumps of ice inside a planet's ring                      |
| `tiny-crowd`      | Tiny crowd      | Cockle beach    | Sledge hill        | A beach at low water with tiny people                    |
| `colony`          | Colony          | Huddle          | Pink flight        | A huddle of upright birds on an ice shelf                |
| `packed-sand`     | Packed sand     | In the bottle   | Falling hills      | A bottle packed with dyed sand                           |
| `flip-discs`      | Flip board      | Waiting hall    | Rolling front      | A board of turning discs in a station hall               |
| `parasols`        | Parasols        | Beach rows      | Night stalls       | A beach of parasols at noon, from a balcony              |

## Worlds

| Id                | Name            | a                | b               | What it draws                                        |
| ----------------- | --------------- | ---------------- | --------------- | ---------------------------------------------------- |
| `black-hole`      | Black hole      | Disc             | Bent ring       | A black hole with the piece as its glowing disc      |
| `curtains`        | Curtains        | Night sky        | Under water     | Curtains of light over a dark shore                  |
| `night-sea`       | Night sea       | Moonlit          | Heavy sea       | A dark sea with the piece glowing under the waves    |
| `grid-land`       | Grid land       | Low flight       | Contour map     | A flight down a valley of glowing lines at sunset    |
| `silk`            | Silk            | Dark satin       | Falling ink     | Black satin in the wind, dyed with the piece         |
| `lit-cloud`       | Lit cloud       | Deep space       | Window light    | A flight through glowing cloud among stars           |
| `liquid-metal`    | Liquid metal    | Mirror drops     | Soap film       | Drops of liquid metal over a floor that is the piece |
| `light-tunnel`    | Light tunnel    | Lamp rings       | Veined          | A twisting tunnel of black glass and lamps           |
| `curved-lattice`  | Curved lattice  | Light ribbons    | Gold bands      | A flight through a lattice of curved light ribbons   |
| `folded-stone`    | Folded stone    | Lantern          | Crystal city    | Stone folded into lace, lit from inside              |
| `night-city`      | Night city      | Towers           | Basalt          | The spectrum as a city at night, flown over          |
| `star`            | Star            | Burning          | Eclipse         | One star turning in the dark                         |
| `river-lanterns`  | River lanterns  | Downstream       | From the bridge | Lanterns on a dark river at night                    |
| `block-garden`    | Block garden    | Little town      | Shelf of houses | A town of painted wooden blocks on a table           |
| `banded-planet`   | Banded planet   | Storm belts      | Thin rim        | Close over a banded giant planet                     |
| `crystal-hall`    | Crystal hall    | Great beams      | Geode           | A cave of giant crystal beams                        |
| `moonscape`       | Moonscape       | Raking sun       | Earth-lit       | A cratered plain under a low sun                     |
| `small-world`     | Small world     | Round moor       | Round sky       | A small ball of moorland in a pale sky               |
| `one-sided-road`  | One-sided road  | Twisted lane     | Knotted canal   | A band of land with a half turn in it                |
| `walking-village` | Walking village | Low tide         | Among the legs  | Fishing sheds walking on thin legs across a wet flat |
| `indoor-tide`     | Indoor tide     | Dining room      | Stair falls     | A house whose ground floor is the sea                |
| `step-well`       | Step well       | Noon triangles   | At the pool     | A stepped well of honey stone                        |
| `big-sleepers`    | Big sleepers    | The shaggy one   | Harbour guest   | A hill that is a sleeping creature, at dawn          |
| `music-box-town`  | Music box town  | Round the barrel | Star wheels     | A little town on a turning music-box barrel          |
| `toy-railway`     | Toy railway     | Over the table   | Engine view     | A model railway in window light                      |
| `hedge-maze`      | Hedge maze      | Fogged lanes     | Clipped court   | A round hedge maze full of mist                      |
| `street-carpet`   | Street carpet   | Before the crowd | After the crowd | A street carpet of dyed sawdust and petals           |
| `balloon-morning` | Balloon morning | Over the mist    | Own shadow      | Silk balloons over a misty valley                    |
| `sail-caravan`    | Sail caravan    | Salt crossing    | Ice boats       | Carts under sails on a salt plain                    |
| `reed-hall`       | Reed hall       | Arches inside    | Over the marsh  | Inside a hall built of reeds                         |
| `endless-shelves` | Endless shelves | Down the shaft   | Ladder row      | A well of shelves and lamps, looked down into        |
| `sugar-hills`     | Sugar hills     | Iced buns        | Sweet counter   | Iced buns as big as hills                            |
| `eye-crater`      | Dark pool       | Outer slope      | Fringed lake    | A black crater lake with walls of rope               |
| `passed-along`    | Passed along    | Arms by day      | Lamps at anchor | Signal towers passing a shape from hill to hill      |
| `alley-sun`       | Alley sun       | Smoke of stalls  | Cat stair       | Sun through smoke in a market alley                  |

## Gradients

| Id                | Name              | a               | b              | What it draws                                      |
| ----------------- | ----------------- | --------------- | -------------- | -------------------------------------------------- |
| `colour-field`    | Colour field      | Fog             | Coarse print   | The piece as light under a low fog                 |
| `dusk`            | Dusk              | Over water      | Ribbed glass   | The sky after sunset over still water              |
| `soft-lights`     | Soft lights       | Frosted glass   | Cut gels       | Soft lights drifting behind frosted glass          |
| `still-life`      | Still life        | Low sun         | Stipple        | Five matte balls before a glowing disc             |
| `ribbons`         | Ribbons           | Hanging cloth   | Standing glass | Wide coloured ribbons turning in the dark          |
| `prism`           | Prism             | Beam            | Thin films     | White light fanned into colour by a block of glass |
| `slow-lumen`      | Slow lumen        | Unfolding       | Turning over   | Veils of light unfolding out of threads            |
| `closed-eyes`     | Closed eyes       | Toward the sun  | Pressed        | The red of shut eyelids turned to the sun          |
| `light-doorway`   | Light doorway     | Door ajar       | Light well     | A dim room with a door ajar to the light           |
| `white-fog`       | White fog         | Snow field      | Bare trees     | A white field in fog                               |
| `colour-wheels`   | Colour wheels     | Discs           | Half rounds    | Painted wheels crossing on canvas                  |
| `breath-pane`     | Breath pane       | Misted          | Greenhouse     | A misted window onto an evening garden             |
| `sun-halos`       | Sun halos         | Ice haze        | Moon ring      | Halos round a low sun in a winter sky              |
| `scraped-wax`     | Scraped wax       | Slow edge       | Under black    | Coloured wax pulled back by a blade                |
| `car-wash`        | Car wash          | Foam ropes      | Blower drops   | The view through a windscreen in a car wash        |
| `dust-wall`       | Dust wall         | Leaning wall    | Saffron inside | A wall of dust over a straw plain                  |
| `mountain-shadow` | Mountain's shadow | Cone of shade   | Climbing shade | A mountain's shadow over cloud at sunrise          |
| `wire-cabins`     | Wire cabins       | Above the cloud | Lit chain      | Cable car cabins over a sea of cloud               |
| `glass-brick`     | Glass bricks      | Garden behind   | Stair at night | A curved wall of glass blocks                      |
| `dyers-bank`      | Dyer's bank       | Cloth on sand   | Vat yard       | Dyed cloth drying on a river bank                  |
| `blue-column`     | Blue column       | On the cable    | Sand rim       | One column of sea, light to dark                   |
| `thin-air`        | Thin air          | Edge of space   | Dawn launch    | A high balloon at the edge of space                |
| `hot-gather`      | Hot gather        | At the bench    | Pulled thread  | Molten glass in a dim glass shop                   |
| `before-curtain`  | Before the show   | Under the hem   | Gathered swags | A velvet theatre curtain from the front row        |

## Earth and sky

| Id                | Name             | a                | b               | What it draws                                        |
| ----------------- | ---------------- | ---------------- | --------------- | ---------------------------------------------------- |
| `meadow`          | Meadow           | Long grass       | Still water     | Long grass in the last light with glowing seed heads |
| `flowers`         | Flowers          | Flower field     | One bloom       | A meadow of flowers in evening light                 |
| `canopy`          | Canopy           | Looking up       | Forest floor    | Looking up through leaves at the evening sky         |
| `hills`           | Hills            | Dawn mist        | Dunes           | Ranges of hills at dawn with mist                    |
| `clouds`          | Clouds           | Heaps            | Rain            | A sky of soft heaped clouds over low land            |
| `pond`            | Pond             | Lilies           | Stream          | A pond with lily leaves and flowers                  |
| `leaf`            | Leaf             | Backlit          | Wing            | One leaf very close with the sun behind it           |
| `growth`          | Growth           | Rings            | Delta           | Rings growing on the cut face of a trunk             |
| `flock`           | Flock            | Evening birds    | Fireflies       | A flock of small birds turning at dusk               |
| `fish-sky`        | Fish's sky       | Open water       | Under ice       | Looking up from the bottom of a lake                 |
| `lava-field`      | Lava field       | Crust            | Shore           | Cooling lava at dusk                                 |
| `drifters`        | Drifters         | Night water      | Drawn plate     | Jellyfish in dark water                              |
| `agate`           | Agate            | Slice            | Landscape stone | A polished slice of agate, lit from behind           |
| `crossed-light`   | Crossed light    | Growing fans     | Needle field    | Crystals between crossed polarisers                  |
| `sea-overhead`    | Sea overhead     | Noon             | Long evening    | A sand plain under a ceiling that is the sea         |
| `below-the-line`  | Below the line   | Split view       | From beneath    | An iceberg under a still waterline                   |
| `snow-letter`     | Sky letter       | One crystal      | Fallen snow     | One ice crystal on grey glass                        |
| `glowing-shore`   | Glowing shore    | Night tide       | Wading          | Waves glowing blue on a night beach                  |
| `frost`           | Frost            | Window           | Grass           | Frost on a window before dawn                        |
| `far-storm`       | Far storm        | Over the plain   | Over the tops   | A far thunderhead over a dark plain at night         |
| `drip-cave`       | Drip cave        | Straw ceiling    | Backlit drapery | A cave of stone straws over a still pool             |
| `snowfall`        | Snowfall         | Street lamp      | Pine wood       | Snow falling under a street lamp                     |
| `worn-passage`    | Worn passage     | Desert slot      | Melt hall       | A narrow sandstone canyon                            |
| `behind-the-fall` | Behind the fall  | From the ledge   | Five falls      | Behind a waterfall, looking out                      |
| `storm-eye`       | Storm eye        | From orbit       | Inside the wall | A storm seen from far above at sunrise               |
| `moss-walker`     | Moss walker      | In the moss      | Ash grey        | A soft eight-legged beast walking through moss       |
| `dew-web`         | Dew web          | One orb          | Gorse at dawn   | A spider web strung with dew at first light          |
| `roped-pines`     | Roped pines      | Snow garden      | Under the ropes | Roped pine trees across a winter pond                |
| `salt-steps`      | Salt steps       | Mountain pans    | Shore cones     | Stepped salt pools on a valley side                  |
| `between-tides`   | Between tides    | Drying harbour   | Under the pier  | A stone harbour at low water                         |
| `cast-net`        | Cast net         | Thrown open      | Lift nets       | A net thrown from a boat at sunrise                  |
| `pollen-fur`      | Pollen fur       | In the coat      | On the stamens  | Inside a bumblebee's coat                            |
| `root-bridge`     | Grown bridge     | Across the gorge | Walking over    | A root bridge in a misty gorge                       |
| `quick-garden`    | Weeks in minutes | Climbing beans   | Bulbs on glass  | Beans climbing strings out of soil                   |
| `beetle-drawer`   | Beetle drawer    | Open drawer      | One back        | A museum drawer of beetles                           |
| `steam-line`      | Steam line       | Trestle at night | Iron footbridge | A night train crossing a trestle under the moon      |

## Paint and ink

| Id                 | Name             | a                | b                | What it draws                                        |
| ------------------ | ---------------- | ---------------- | ---------------- | ---------------------------------------------------- |
| `floated-ink`      | Floating ink     | Breath rings     | Drawn comb       | Ink floating on water in fine rings                  |
| `long-scroll`      | Long scroll      | Handscroll       | Folding screen   | A painted scroll open on a table                     |
| `scraped-black`    | Scraped black    | Lone shell       | Unlit stair      | A snail shell scraped out of velvet black            |
| `floating-signs`   | Floating signs   | Washed blue      | Night ground     | Small painted signs tied to one slack cord           |
| `thick-paint`      | Thick paint      | Ploughed slope   | Sea grass        | A ploughed slope in thick strokes of paint           |
| `thrown-lines`     | Thrown lines     | Flung            | Swung can        | Strands of enamel flung across linen                 |
| `poured-veils`     | Poured veils     | Veils            | Dried pools      | Thin paint poured on raw cotton                      |
| `small-squares`    | Small squares    | Watercolour      | Sandbanks        | A net of watercolour squares                         |
| `sun-prints`       | Sun prints       | Ferns            | Seaweed          | Plants printed white on sun-sensitive blue           |
| `wood-print`       | Wood print       | Evening sea      | Rain on terraces | A colour woodcut of a bay at evening                 |
| `torn-wall`        | Torn wall        | Many sheets      | Whitewashed      | A street wall of torn posters                        |
| `house-brush`      | House brush      | Five bars        | Crossed          | Five great strokes of house paint                    |
| `cut-paper`        | Cut paper shapes | With its hole    | Folded cut       | Painted paper cut-outs laid edge to edge             |
| `facets`           | Facets           | Tabletop         | Window and stair | A still life seen from several sides at once         |
| `slice-of-country` | Slice of country | Valley block     | Fire block       | A wedge of countryside cut out like cake             |
| `river-plates`     | River plates     | Plate rack       | Round the jar    | One river painted across a rack of dishes            |
| `moon-terrace`     | Moon terrace     | First rain       | Moonrise         | A white house in watercolour on burnished paper      |
| `brushed-sand`     | Brushed sand     | Marsh            | Harbour town     | Sand on lit glass, drawn by fingers                  |
| `lifted-roofs`     | Lifted roofs     | Rooms and clouds | Snowed veranda   | A house seen from above with its roofs off           |
| `black-crowd`      | Black crowd      | Skating pond     | Ferry landing    | A black crowd by a frozen pond, as a woodblock print |

## Cloth, paper, glass

| Id                | Name             | a                 | b                | What it draws                                   |
| ----------------- | ---------------- | ----------------- | ---------------- | ----------------------------------------------- |
| `moon-jar`        | One jar          | On the sill       | Night side       | A white porcelain moon jar on a shelf           |
| `gold-on-black`   | Gold on black    | Autumn grass      | Moon and shell   | Gold powder on black lacquer                    |
| `gold-tiles`      | Gold tiles       | Apse              | Sea floor        | A gold mosaic vault with a light moving over it |
| `knit-and-ravel`  | Knit and ravel   | On the needles    | Coming undone    | Knitted wool on a needle in window light        |
| `loom-draft`      | Shed and shuttle | Linen             | Point paper      | Cloth on a loom, thread over thread             |
| `star-plaster`    | Opening stars    | Carved plaster    | Under the dome   | Plaster carved into straps and stars            |
| `marble`          | Marble           | Twisted canes     | Flower weight    | One glass marble, hugely enlarged               |
| `strip-quilt`     | Strip quilt      | On the bed        | On the line      | A quilt pieced from denim strips                |
| `folded-indigo`   | Folded dye       | Clamped triangles | Stitched rings   | A sheet opened after indigo dyeing              |
| `rib-lantern`     | Rib lantern      | White room        | Only lamp        | A huge paper lantern in a corner                |
| `knotted-cords`   | Knotted cords    | Fanned            | Hung straight    | Knotted cords hung on a sunlit wall             |
| `stand-up-page`   | Stand-up page    | Garden            | Towers of paper  | A pop-up book open under a lamp                 |
| `paper-wheels`    | Paper wheels     | Stacked discs     | Nested frames    | Paper wheels on a pin over a book               |
| `oiled-umbrellas` | Oiled umbrellas  | Drying lawn       | Three hubs       | Paper umbrellas drying on a lawn                |
| `blanket-country` | Blanket country  | Under the lamp    | Moonlit pillows  | Hills of felted wool, seen from a pillow        |
| `pecking-hens`    | Pecking hens     | One paddle        | Whole yard       | A wooden toy of pecking hens                    |
| `groaning-wheels` | Groaning wheels  | Under the rim     | Across the river | Under a wooden water wheel                      |
| `painted-grotto`  | Painted grotto   | Through the tank  | Cloud rails      | Goldfish in a tank with a painted grotto        |
| `bitten-bark`     | Bitten bark      | Held to light     | On blue snow     | Birch bark against a bright window              |
| `half-made-world` | Half-made world  | Pasted halfway    | Peeled flat      | A globe half covered with its paper map         |

## Light and shadow

| Id                | Name              | a                | b               | What it draws                                  |
| ----------------- | ----------------- | ---------------- | --------------- | ---------------------------------------------- |
| `small-suns`      | Small suns        | On the wall      | On white cloth  | Round images of the sun in leaf shade          |
| `paper-screen`    | Paper screen      | Leaf shadow      | Lamp within     | A paper screen with the sun behind it          |
| `rose-window`     | Rose window       | Rose             | Tall lights     | A round stained-glass window                   |
| `scratched-film`  | Scratched film    | Scratches        | Clear leader    | Hand-scratched film on a lamp                  |
| `candlelight`     | Candlelight       | One flame        | Many steps      | A candle behind a bowl in a niche              |
| `oil-slide`       | Oil slide         | Dye and oil      | Cells           | Coloured oil cells thrown on a wall            |
| `burnt-gate`      | Burnt gate        | Through the heat | Melted sheet    | A film frame burning in the projector gate     |
| `last-sparkler`   | Last sparkler     | Pine needles     | Willow          | One sparkler at night                          |
| `pierced-drum`    | Pierced drum      | Round holes      | Slots and combs | A pierced lantern drum turning in a dark room  |
| `upside-room`     | Upside room       | Plaster wall     | Attic           | A room made into a camera obscura              |
| `wave-machine`    | Wave machine      | From the stalls  | From the wings  | A stage sea of turning painted rollers         |
| `daylight-smoke`  | Daylight smoke    | Smoke flowers    | Weeping lines   | Fireworks of coloured smoke by day             |
| `five-shadows`    | Coloured shadows  | Hung branch      | Cut card        | Five coloured lamps on a white wall            |
| `bent-tubes`      | Bent tubes        | Wall drawing     | By day          | A bent glass tube that glows on bare concrete  |
| `haze-beams`      | Haze beams        | Pale hall        | Sheet           | Light beams through haze in an empty hall      |
| `beam-shadows`    | Beam shadows      | Long wall        | Granary lane    | A mud wall with beam ends and their shadows    |
| `drowned-columns` | Drowned columns   | Lamp boat        | Broken roof     | A flooded hall of columns underground          |
| `stained-sand`    | Stained sand      | Planted sheets   | Wet evening     | Coloured shadows of glass sheets on white sand |
| `sleeper-berth`   | Sleeping car      | Lower berth      | Corridor        | Awake in a night train's lower berth           |
| `hide-shadows`    | Hide shadows      | Lit cloth        | Players side    | Shadows of painted hide on a lit cloth         |
| `sun-yard`        | Sun instruments   | Shadow stair     | Sunk bowl       | A rose plaster yard in early sun               |
| `stage-ghost`     | Ghost in glass    | Parlour set      | Under the stage | Pale things in a sheet of glass on a stage     |
| `seen-through`    | Seen through      | Great coil       | Tulip bed       | Shells as rays see them                        |
| `rolled-show`     | Cranked show      | Barn night       | Behind the roll | Cut-paper country rolling past in a lit box    |
| `vapour-tracks`   | Threads in vapour | Cloud box        | Plate of curls  | Trails condensing in a box of mist             |

## Shapes and rooms

| Id                | Name            | a                | b                      | What it draws                                    |
| ----------------- | --------------- | ---------------- | ---------------------- | ------------------------------------------------ |
| `humming-rods`    | Humming rods    | Five rods        | One long wire          | Steel rods shaken into a blur                    |
| `turning-rooms`   | Turning rooms   | Grey rooms       | Open ceilings          | Grey rooms, each turned a quarter                |
| `iron-filings`    | Iron filings    | Filings          | Spiked fluid           | Iron needles on paper over hidden magnets        |
| `balance`         | Balance         | Found plates     | Straw frames           | A hanging mobile of found things                 |
| `empty-square`    | Empty square    | Paved plain      | Wide steps             | An empty square with shadows of things not there |
| `glass-skeletons` | Glass skeletons | Turning lattice  | Scattered sand         | A turning ball of glass lattice                  |
| `belted-air`      | Belted air      | Standing         | Squeezed between walls | A blown-up cloth body tied with belts            |
| `strung-form`     | Strung form     | Brass hoops      | Crossed bars           | Brass hoops strung with silk                     |
| `spinning-tops`   | Spinning tops   | On the table     | On the rail            | Five wooden tops spinning on boards              |
| `thousand-cells`  | Thousand cells  | Great cell kite  | Long train             | A kite of small silk cells in a pale sky         |
| `spilled-strips`  | Spilled strips  | On the board     | On edge                | Strips of material spilled on a board            |
| `jelly-palace`    | Jelly palace    | Unmoulded        | Inside the aspic       | A jelly shaped like a palace                     |
| `card-hills`      | Card hills      | White model      | Poured lake            | A valley built of white card contours            |
| `straw-walkers`   | Straw walkers   | Over the snow    | Rag coats              | Walking straw figures crossing a snowfield       |
| `woven-walls`     | Woven walls     | Basket half made | Fish trap              | Inside a basket being woven                      |
| `bone-nave`       | Bone nave       | Sea floor lamp   | Daylit hall            | Inside a whale's bones on the sea floor          |
| `chair-ride`      | Chair ride      | From the grass   | Far lit top            | A chair ride turning overhead                    |
| `false-journey`   | False journey   | Carriage side    | Behind the belts       | A landscape on belts past a train window         |
| `steep-balconies` | Steep balconies | Up the well      | Down the rails         | Looking up a court of balconies                  |
| `dove-tower`      | Dove tower      | Ringed niches    | Melon field            | Looking up inside a dove tower                   |
| `grown-stairs`    | Grown stairs    | Colour city      | Salt windows           | A metal crystal seen so near it is a town        |
| `wax-loaf`        | Wax loaf        | Cut face         | Fanned slices          | A loaf of coloured wax under a blade             |

## Lines and patterns

| Id                  | Name              | a                | b              | What it draws                                    |
| ------------------- | ----------------- | ---------------- | -------------- | ------------------------------------------------ |
| `slow-cadence`      | Coming round      | Beads on paper   | Fine arms      | Beads of ink gathering into figures              |
| `beam-figures`      | Beam figures      | Screen           | Long trace     | An oscilloscope beam drawing mesh figures        |
| `touching-circles`  | Touching circles  | Painted board    | Ink lines      | Circles that all touch, on cedar planks          |
| `one-spiral`        | One spiral        | Engraved         | Loose hand     | One spiral line drawing shapes by its thickness  |
| `slow-stripes`      | Slow stripes      | Leaning waves    | Folded cloth   | Soft stripes that seem to roll in waves          |
| `smoke-streams`     | Smoke streams     | Five bodies      | Broken wake    | Smoke threads parting round hidden bodies        |
| `ember-trail`       | Ember trail       | Powder maze      | Hung coil      | An incense trail burning in ash                  |
| `worn-floor`        | Worn floor        | Dry stone        | Rained on      | An old marble floor of lozenges                  |
| `finish-strip`      | Finish strip      | Things passing   | Once round     | A slit-scan photograph of time                   |
| `shrinking-tiles`   | Shrinking tiles   | Cut leaves round | Glass cap      | Paper leaves shrinking toward a rim              |
| `mirror-column`     | Mirror column     | Round column     | Pointed cone   | A smear of paint made whole in a mirror column   |
| `domino-run`        | Domino run        | Schoolroom floor | Garden wall    | A long run of standing dominoes                  |
| `hundred-compasses` | Hundred compasses | Carried magnet   | Floating corks | A sheet covered with small compasses             |
| `book-organ`        | Street organ      | Folding card     | Pipe front     | The folding book of a street organ               |
| `old-courses`       | Old courses       | Flood plain      | Crescent lake  | A looping river and its old beds, from a balloon |
| `ribbon-pole`       | Plaited pole      | Village green    | Down the braid | A maypole from straight above                    |

## Backplates

| Id      | Name  | a    | b     | What it draws                           |
| ------- | ----- | ---- | ----- | --------------------------------------- |
| `table` | Table | Wood | Cloth | A table seen from above, to lay gear on |

A backplate is a ground for what a host lays over the picture, such as a device plate or a title. It is dark, flat on and slow, and follows the music with light alone.
