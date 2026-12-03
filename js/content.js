// Lesson script. Student-facing text lives here; answers never do.
// "voice" is the short opening line of each screen (plain text; _x makes a subscript).
// "body" is the reading. Guided examples use "walk": given lines, required, solution rows (one equal sign per row), answer.
const CONTENT = (() => {
  const S = (id, part, title, voice, body, o = {}) => Object.assign({ kind: 'screen', id, part, title, voice, body }, o);

  const review = [
    S('r.heat', 'R', 'Heat and temperature',
      'Heat and temperature are related, but they are not the same thing.',
      `<p><b>Temperature</b> tells how hot or cold something is. <b>Heat</b> is the energy that moves from a warmer object to a cooler one because of the temperature difference between them. Heat flows until the two reach the same temperature.</p>
       <p>Two objects can share a temperature and still hold very different amounts of thermal energy. A bathtub of warm water holds far more than a cup of water at the same temperature, simply because the bathtub has more mass.</p>
       <p class="callout">Every mass in this lesson is in <b>kilograms</b>. When a problem gives grams, divide by 1000 first.</p>`, { ask: 'a.r.heat' }),
    S('r.dT', 'R', 'Finding the change in temperature',
      'To describe how much something warms up or cools down, compare its final and starting temperatures.',
      `<p class="eq">ΔT = T<sub>f</sub> − T<sub>i</sub></p>
       <p>Here T<sub>f</sub> is the final temperature and T<sub>i</sub> is the initial temperature. Always subtract in that order, because the sign of ΔT will tell us the direction of the heat later.</p>
       <ul><li>Ice water warming from 5 °C to 25 °C: ΔT = +20 °C.</li><li>Hot soup cooling from 90 °C to 60 °C: ΔT = −30 °C.</li></ul>
       <p>A change of 1 °C is the same size as a change of 1 K, so ΔT has the same number in either unit.</p>`, { ask: 'a.r.dT' }),
    S('r.three', 'R', 'Three things heat depends on',
      'How much heat does it take to warm something up? Three factors decide it.',
      `<p>Change one factor at a time and keep the other two fixed:</p>
       <ul><li>The <b>mass</b> of the material: a full pot takes longer to heat than half a pot.</li>
       <li>The <b>temperature change</b>: warming water to 40 °C needs less heat than bringing it to a boil.</li>
       <li>What the material is <b>made of</b>: equal masses of different materials need different amounts of heat for the same temperature change. A metal spoon in hot soup warms much faster than the soup does.</li></ul>
       <p>The third factor is the one we give a name and a number to next.</p>`, { ask: 'a.r.three' }),
    S('r.c', 'R', 'Specific heat capacity',
      'Every material has its own value for how strongly it resists a temperature change.',
      `<p><b>Specific heat capacity, c</b>, is the heat needed by 1 kg of a substance to raise its temperature by 1 K. It works like a fingerprint of the material.</p>
       <table class="t"><tr><th>Substance</th><th>c in J/(kg·K)</th></tr>
       <tr><td>Water</td><td>4186</td></tr><tr><td>Ethyl alcohol</td><td>2400</td></tr><tr><td>Aluminum</td><td>900</td></tr>
       <tr><td>Iron</td><td>448</td></tr><tr><td>Copper</td><td>387</td></tr><tr><td>Lead</td><td>128</td></tr></table>
       <p>A <b>high c</b> means a lot of heat is needed for a small temperature change, so the material warms slowly. A <b>low c</b> means a little heat makes the temperature jump, so the material warms quickly.</p>`, { ask: 'a.r.c' }),
    S('r.phase', 'R', 'Ice, water and steam differ',
      'One substance can have more than one specific heat, depending on its phase.',
      `<p>The <i>same substance</i> has a <i>different</i> specific heat in each phase. Water is the example we will use most:</p>
       <table class="t"><tr><th>Water in its</th><th>c in J/(kg·K)</th></tr><tr><td>Ice phase</td><td>2090</td></tr><tr><td>Liquid phase</td><td>4186</td></tr><tr><td>Steam phase</td><td>2010</td></tr></table>
       <p class="callout">Use the value for the phase the substance is in during that stage. Using 4186 for everything is one of the most common mistakes in later problems, so check the phase before you pick c.</p>`, { ask: 'a.r.phase' }),
    S('r.eq', 'R', 'The heat equation',
      'Heat grows with the mass, with the temperature change and with c, so the three simply multiply.',
      `<p class="eq">Q = m c ΔT</p>
       <ul><li><b>Q</b>: heat that enters or leaves, in joules (J). Positive if absorbed, negative if released.</li>
       <li><b>m</b>: mass, in kilograms.</li><li><b>c</b>: specific heat capacity of the material in its current phase.</li>
       <li><b>ΔT</b>: final minus initial temperature.</li></ul>
       <p>The units check out: kg × J/(kg·K) × K leaves joules. Heat that changes the temperature is called <b>sensible heat</b>, because a thermometer can sense it.</p>`, { ask: 'a.r.eq' }),
    S('r.ge1', 'R', 'Guided example 1',
      'A first full solution, shown one line at a time. Compare each line with what you would have written.', '',
      { walk: {
        problem: 'In an effort to stay awake for an all-night study session, a student makes a cup of coffee by first placing a 200 W electric immersion heater in 0.320 kg of water. How much heat must be added to the water to raise its temperature from 20.0°C to 80.0°C?',
        ref: 'Freedman, Young, and Ford, Sears and Zemansky\'s University Physics, Chapter 17, Problem 17.24 (part a only), Section 17.5.',
        given: ['m = 0.320 kg', 'T<sub>i</sub> = 20.0 °C', 'T<sub>f</sub> = 80.0 °C', 'c = 4186 J/(kg·°C), liquid water'],
        required: 'Q, the heat added to the water',
        rows: [['Q', 'm c ΔT'], ['', 'm c (T<sub>f</sub> − T<sub>i</sub>)'], ['', '(0.320 kg)(4186 J/(kg·°C))(80.0 °C − 20.0 °C)'], ['', '(0.320 kg)(4186 J/(kg·°C))(60.0 °C)'], ['', '80,371.20 J']],
        answer: 'Q = 80,371.20 J of heat must be added.' } }),
    S('r.sign', 'R', 'Heating adds, cooling removes',
      'A negative answer is not a mistake. It tells you the direction of the heat.',
      `<p>The sign of ΔT decides the sign of Q.</p>
       <ul><li><b>Heating</b>: ΔT &gt; 0, so Q &gt; 0. Energy <i>enters</i> the object.</li><li><b>Cooling</b>: ΔT &lt; 0, so Q &lt; 0. Energy <i>leaves</i> the object.</li></ul>
       <p>When a problem asks for the heat <i>input</i> to something else, such as skin touched by hot water, the answer is the amount of heat the first object lost, written as a positive number for the receiver.</p>`, { ask: 'a.r.sign' }),
    S('r.ge2', 'R', 'Guided example 2',
      'This is the first cooling problem, so watch the sign. The water loses energy, but the question asks about the skin.', '',
      { walk: {
        problem: 'What is the amount of heat input to your skin when it receives the heat released by 25.0 g of water initially at 100.0°C, when it is cooled to skin temperature (34.0°C)?',
        ref: 'Freedman, Young, and Ford, Sears and Zemansky\'s University Physics, Chapter 17, Problem 17.46 (part b), Section 17.6.',
        given: ['m = 0.0250 kg (25.0 g ÷ 1000)', 'T<sub>i</sub> = 100.0 °C', 'T<sub>f</sub> = 34.0 °C', 'c = 4186 J/(kg·°C), liquid water'],
        required: 'Q<sub>skin</sub>, the heat input to the skin',
        rows: [['Q<sub>water</sub>', 'm c ΔT'], ['', 'm c (T<sub>f</sub> − T<sub>i</sub>)'], ['', '(0.0250 kg)(4186 J/(kg·°C))(34.0 °C − 100.0 °C)'], ['', '(0.0250 kg)(4186 J/(kg·°C))(−66.0 °C)'], ['', '−6,906.90 J'], ['Q<sub>skin</sub>', '−Q<sub>water</sub>'], ['', '+6,906.90 J']],
        answer: 'The skin receives 6,906.90 J. The water\'s Q is negative because it loses heat, and the skin gains exactly that amount.' } })
  ];

  const lesson = [
    // ---------- PART 1 ----------
    S('p1.hook', 'p1', 'When the temperature stops rising',
      'Heat can keep flowing into a substance while its thermometer reading stays put. Here is how that looks.',
      `<p>Imagine heating a block of ice at a steady rate and plotting its temperature:</p>
       <ul><li>The temperature <b>rises</b> as the ice warms.</li><li>At <b>0 °C it stops rising</b>, even though heat is still being supplied.</li><li>Once all the ice has melted, the temperature <b>rises again</b>.</li></ul>
       <p>The same thing happens when water boils: it holds at <b>100 °C</b> however high you turn the flame. The flat parts of the graph are the new idea in this lesson.</p>`, { fig: 'curveQual', ask: 'a.p1.hook' }),
    S('p1.names', 'p1', 'Six phase changes',
      'A phase change is a switch between solid, liquid and gas. Each switch has its own name.',
      `<p>Every one of these is something you have probably seen:</p>
       <table class="t">
        <tr><td><b>Melting</b></td><td>solid to liquid: an ice cube in a drink</td></tr>
        <tr><td><b>Freezing</b></td><td>liquid to solid: water in an ice tray</td></tr>
        <tr><td><b>Vaporization</b></td><td>liquid to gas: a pot of water boiling</td></tr>
        <tr><td><b>Condensation</b></td><td>gas to liquid: droplets on a cold glass</td></tr>
        <tr><td><b>Sublimation</b></td><td>solid straight to gas: dry ice, or a mothball slowly vanishing</td></tr>
        <tr><td><b>Deposition</b></td><td>gas straight to solid: frost forming on freezer walls</td></tr></table>
       <p class="note">The calculations in this lesson use melting, freezing, vaporization and condensation only.</p>`, { fig: 'phases', ask: 'a.p1.names' }),
    S('p1.dir', 'p1', 'Which changes take heat in?',
      'Every phase change either takes heat in or gives heat out, and each change has an opposite that does the reverse.',
      `<p>In the figure, red arrows mark the changes that <b>absorb</b> heat and blue arrows mark the changes that <b>release</b> heat.</p>
       <ul><li><span class="hot">Absorb heat</span>: melting, vaporization and sublimation. The particles need energy to loosen up or break away.</li>
       <li><span class="cold">Release heat</span>: freezing, condensation and deposition. The particles give energy back as they settle together.</li></ul>
       <p>A change and its opposite happen at the same temperature, with the heat flowing in opposite directions. Ice melts at 0 °C by absorbing heat, and water freezes at 0 °C by releasing the same amount.</p>`, { fig: 'phases', ask: 'a.p1.dir' }),
    S('p1.plateau', 'p1', 'Reading the flat segments',
      'On a heating graph, the slanted pieces and the flat pieces tell two different stories.',
      `<p>On a slanted piece the temperature changes. On a <b>flat piece</b> the temperature stays fixed. A flat piece does <i>not</i> mean the heat has stopped. It means heat keeps entering while the temperature holds still, so the energy is being used for something other than warming.</p>
       <p>Two quantities will describe this energy. We only name them for now:</p>
       <ul><li><b>L<sub>f</sub></b>, the latent heat of fusion: the heat per kilogram needed to melt a solid.</li>
       <li><b>L<sub>v</sub></b>, the latent heat of vaporization: the heat per kilogram needed to boil a liquid.</li></ul>`, { fig: 'curveQual', ask: 'a.p1.plateau' }),
    S('p1.energy', 'p1', 'Where does the energy go?',
      'The heat has to go somewhere. During a phase change it goes into the particles\' bonds instead of their speed.',
      `<p>Think of a crowd holding hands. Warming makes everyone jog faster. Melting is people letting go of each other\'s hands: the jogging speed is the same, but the grip is gone.</p>
       <p>In a change of state, the heat <b>loosens or breaks the bonds</b> between particles instead of speeding them up. Temperature tracks how fast the particles move, so if the heat is not speeding them up, the temperature cannot rise. Once the bonds have changed, any further heat speeds the particles up again and the temperature climbs.</p>`, { fig: 'particles', ask: 'a.p1.energy' }),
    S('p1.points', 'p1', 'Melting and boiling points',
      'Two temperatures tell you which stage of the heating curve a substance is in.',
      `<table class="t"><tr><th>Substance</th><th>Melts at</th><th>Boils at</th></tr>
        <tr><td>Water</td><td>0 °C</td><td>100 °C</td></tr><tr><td>Ethyl alcohol</td><td>−114 °C</td><td>78 °C</td></tr><tr><td>Lead</td><td>327.3 °C</td><td>1750 °C</td></tr></table>
       <p>Below the melting point the substance is a solid. Between the two points it is a liquid. Above the boiling point it is a gas. Melting and freezing share one temperature, and boiling and condensing share another.</p>
       <p class="note">Values are for normal atmospheric pressure.</p>`, { ask: 'a.p1.points' }),
    { kind: 'check', id: 'cc1', part: 'p1' },

    // ---------- PART 2 ----------
    S('p2.latent', 'p2', 'Specific latent heat',
      'The heat used in a phase change has a name that describes how it behaves: it is hidden.',
      `<p>"Latent" means <b>hidden</b>. During a phase change, heat goes in but the thermometer does not move, so the energy seems to disappear. It has not. It is stored in the new arrangement of the particles.</p>
       <p>You can see this when an ice cube is dropped into a drink. The cube takes energy from the drink to melt, while the cube itself stays at 0 °C the whole time it is melting.</p>
       <p>The <b>specific latent heat</b> is the heat needed to change the phase of 1 kg of a substance. Its unit, J/kg, has no kelvin in it, because no temperature change is involved.</p>`, { ask: 'a.p2.latent' }),
    S('p2.beaker', 'p2', 'Ice melting in a beaker',
      'Watch the thermometer rather than the ice, and ask where the heat is going.',
      `<p>Heat keeps flowing into the beaker. The ice cubes melt one after another, yet the thermometer reads <b>0 °C</b> the whole time.</p>
       <p>All of that heat is breaking bonds between particles, so it is counted with <b>Q = mL<sub>f</sub></b>. There is no temperature change to include, which is why no c or ΔT appears in this equation.</p>
       <p>Only after the last piece of ice has melted does the thermometer begin to climb again.</p>`, { fig: 'beaker', ask: 'a.p2.beaker' }),
    S('p2.table', 'p2', 'Latent heat of some substances',
      'Each substance has its own pair of latent heat values, and there is a pattern in them.',
      `<table class="t"><tr><th>Substance</th><th>L<sub>f</sub> in J/kg</th><th>L<sub>v</sub> in J/kg</th></tr>
        <tr><td>Water</td><td>3.33 × 10⁵</td><td>2.26 × 10⁶</td></tr><tr><td>Ethyl alcohol</td><td>1.04 × 10⁵</td><td>8.54 × 10⁵</td></tr><tr><td>Lead</td><td>2.45 × 10⁴</td><td>8.70 × 10⁵</td></tr></table>
       <p>Read one value to get a feel for the size: 3.33 × 10⁵ J/kg means 333,000 joules for every kilogram of ice that melts.</p>
       <ul><li>Each substance has its <i>own</i> L<sub>f</sub> and L<sub>v</sub>.</li><li>For each substance, <b>L<sub>v</sub> is larger than L<sub>f</sub></b>.</li></ul>
       <p class="callout">Why the difference? Boiling pulls the particles completely apart, but melting only loosens them a little so they stay close together.</p>`, { ask: 'a.p2.table' }),
    S('p2.eq', 'p2', 'The latent heat equation',
      'The phase change equation looks like the heat equation, with the c and ΔT replaced by a single table value.',
      `<p class="eq">Q = m L</p>
       <ul><li><b>Q</b>: heat absorbed or released during the phase change, in joules.</li><li><b>m</b>: the mass that changes phase, in kilograms.</li>
       <li><b>L</b>: specific latent heat, in J/kg. Use L<sub>f</sub> for melting and freezing, and L<sub>v</sub> for boiling and condensing.</li></ul>
       <p>Melting 1.00 kg of ice at 0 °C takes about <b>333,000 J</b>, which is roughly the heat that would warm that same mass of liquid water by 80 K. Heat that changes the phase without changing the temperature is called <b>latent heat</b>.</p>`, { ask: 'a.p2.eq' }),
    S('p2.sign', 'p2', 'Absorbed or released?',
      'The sign idea from the review carries over to phase changes: a negative sign means the substance is giving heat away.',
      `<table class="t"><tr><th>Phase change</th><th>Heat</th><th>Q</th></tr>
        <tr><td>Melting</td><td class="hot">absorbed</td><td>+ m L<sub>f</sub></td></tr><tr><td>Vaporizing</td><td class="hot">absorbed</td><td>+ m L<sub>v</sub></td></tr>
        <tr><td>Freezing</td><td class="cold">released</td><td>− m L<sub>f</sub></td></tr><tr><td>Condensing</td><td class="cold">released</td><td>− m L<sub>v</sub></td></tr></table>
       <p>A freezer pulls heat out of water as it freezes, so Q is negative for the water. Steam gives heat to your skin as it condenses on it, so Q is negative for the steam and positive for the skin. That is why steam burns are so severe: the condensing steam hands over a large amount of latent heat before it even begins to cool.</p>`, { ask: 'a.p2.sign' }),
    { kind: 'check', id: 'cc2', part: 'p2' },

    // ---------- PART 3 ----------
    S('p3.road', 'p3', 'The heating curve roadmap',
      'Real problems usually cross several stages. A heating curve is the map that shows which equation belongs to each one.',
      `<p>Walk along the curve from the lower left. <b>Slanted pieces</b> are stages where the temperature changes, so use <b>mcΔT</b>. <b>Flat pieces</b> are stages where the temperature is fixed, so use <b>mL</b>. Click each lettered piece of the curve to see what it uses.</p>
       <p class="note">The widths are not to scale. The flat piece at 100 °C is really much longer than the one at 0 °C.</p>`, { fig: 'roadmap', ask: 'a.p3.road' }),
    S('p3.rule', 'p3', 'Which equation applies here?',
      'Turn the roadmap into one question you can ask before touching the calculator.',
      `<p class="callout">For every stage, ask: <b>is the temperature changing, or fixed at a melting or boiling point?</b></p>
       <ul><li>Changing: use <b>Q = mcΔT</b> with the c of the phase the substance is in.</li><li>Fixed: use <b>Q = mL</b> with L<sub>f</sub> for melting or freezing, or L<sub>v</sub> for boiling or condensing.</li></ul>
       <p>Using mcΔT on a flat stage gives a heat of zero, because ΔT is zero there. Asking the question first prevents that mistake.</p>`, { ask: 'a.p3.rule' }),
    S('p3.stair', 'p3', 'The staircase method',
      'A path with many stages becomes easy when you treat each stage as one step of a staircase.',
      `<ol><li><b>Sketch</b> the path from the starting temperature to the ending temperature.</li><li><b>Mark</b> every melting and boiling point the path crosses.</li>
       <li>For each <b>slanted</b> step, compute mcΔT with the right c.</li><li>For each <b>flat</b> step, compute mL with the right L.</li>
       <li><b>Add</b> all the steps: Q<sub>total</sub> = Q<sub>1</sub> + Q<sub>2</sub> + …</li></ol>
       <p>Write the mass in kilograms once at the start and reuse it, because the mass is the same in every stage.</p>`, { fig: 'stair', ask: 'a.p3.stair' }),
    S('p3.short', 'p3', 'Shorter paths, same method',
      'Not every problem uses the whole staircase. Count only the stages the path actually crosses.',
      `<table class="t paths"><tr><th>Path</th><th>Stages</th></tr>
        <tr><td>Ice at 0 °C to warm water</td><td>melt, then warm</td></tr><tr><td>Cold water to steam at 100 °C</td><td>warm, then boil</td></tr>
        <tr><td>Ice below 0 °C to water below 100 °C</td><td>warm, melt, warm</td></tr><tr><td>Liquid to vapor at its boiling point</td><td>warm, then vaporize</td></tr></table>
       <p>If a path starts or ends partway along a slanted stage, ΔT is the temperature difference you actually travel, not the width of the whole stage.</p>`, { ask: 'a.p3.short' }),
    S('p3.rev', 'p3', 'Cooling and freezing in reverse',
      'Going down the staircase needs no new equation, only a reversed direction of heat.',
      `<p>Water at room temperature in an ice tray goes through three stages in the freezer: it <b>cools</b> to 0 °C, <b>freezes</b> at 0 °C, then the ice <b>cools</b> further.</p>
       <ul><li>Every Q is <b>negative</b>, because heat leaves the water.</li><li>ΔT is negative on the slanted steps.</li><li>Freezing and condensing use <b>− mL</b>.</li></ul>
       <p>A refrigerator is simply a machine that removes this heat from what you put inside.</p>`, { fig: 'reverse', ask: 'a.p3.rev' }),
    { kind: 'check', id: 'cc3', part: 'p3' },

    // ---------- PART 4 ----------
    S('p4.intro', 'p4', 'Now you solve, step by step',
      'In this part you build full solutions yourself, and the steps open one at a time.',
      `<p>Each step stays locked until the one before it is correct, so you always know your earlier work is sound. At the start the steps are heavily guided, and the guidance becomes lighter as you go.</p>
       <p>You will solve two problems:</p>
       <ol><li><b>Guided example 3</b>: every step is prompted.</li><li><b>Guided example 4</b>: fewer prompts, and the path runs in reverse.</li></ol>
       <p class="callout">Before any calculator work, decide for each stage whether the temperature is changing or fixed.</p>`, { ask: 'a.p4.rule' }),
    { kind: 'builder', id: 'p4.ge3', part: 'p4', builder: 'ge3', title: 'Guided example 3' },
    // Worked solution shown after the guidance (no question, no timer). "after" names the step it follows.
    S('p4.ge3sol', 'p4', 'Guided example 3: solution',
      'The full solution, shown one line at a time. Compare each line with your own work.', '',
      { after: 'p4.ge3', walk: {
        problem: 'How much energy is required to change a 40.0-g ice cube from ice at −10.0°C to steam at 110°C?',
        ref: 'Serway and Jewett, Physics for Scientists and Engineers, Chapter 19, Problem 10, Section 19.3.',
        fig: 'ge3curve',
        given: ['m = 0.0400 kg (40.0 g ÷ 1000)', 'T<sub>i</sub> = −10.0 °C', 'T<sub>f</sub> = 110 °C', 'c<sub>ice</sub> = 2090 J/(kg·°C)', 'L<sub>f</sub> = 3.33 × 10<sup>5</sup> J/kg', 'c<sub>w</sub> = 4186 J/(kg·°C)', 'L<sub>v</sub> = 2.26 × 10<sup>6</sup> J/kg', 'c<sub>s</sub> = 2010 J/(kg·°C)'],
        required: 'Q<sub>total</sub> = ?',
        rows: [
          ['Q<sub>1</sub>', 'm c<sub>ice</sub> ΔT', 'Stage 1: ice warms from −10.0°C to 0°C'], ['', '(0.0400 kg)(2090 J/(kg·°C))(10.0 °C)'], ['', '836.00 J'],
          ['Q<sub>2</sub>', 'm L<sub>f</sub>', 'Stage 2: ice melts at 0°C'], ['', '(0.0400 kg)(3.33 × 10<sup>5</sup> J/kg)'], ['', '13,320.00 J'],
          ['Q<sub>3</sub>', 'm c<sub>w</sub> ΔT', 'Stage 3: water warms from 0°C to 100°C'], ['', '(0.0400 kg)(4186 J/(kg·°C))(100 °C)'], ['', '16,744.00 J'],
          ['Q<sub>4</sub>', 'm L<sub>v</sub>', 'Stage 4: water boils at 100°C'], ['', '(0.0400 kg)(2.26 × 10<sup>6</sup> J/kg)'], ['', '90,400.00 J'],
          ['Q<sub>5</sub>', 'm c<sub>s</sub> ΔT', 'Stage 5: steam warms from 100°C to 110°C'], ['', '(0.0400 kg)(2010 J/(kg·°C))(10.0 °C)'], ['', '804.00 J'],
          ['Q<sub>total</sub>', 'Q<sub>1</sub> + Q<sub>2</sub> + Q<sub>3</sub> + Q<sub>4</sub> + Q<sub>5</sub>', '&nbsp;'], ['', '(836.00 + 13,320.00 + 16,744.00 + 90,400.00 + 804.00) J'], ['', '122,104.00 J']
        ],
        answer: 'Q<sub>total</sub> = 122,104.00 J' } }),
    { kind: 'builder', id: 'p4.ge4', part: 'p4', builder: 'ge4', title: 'Guided example 4' },
    S('p4.ge4sol', 'p4', 'Guided example 4: solution',
      'The full solution, shown one line at a time. Watch the signs as heat leaves the water.', '',
      { after: 'p4.ge4', walk: {
        problem: 'An ice-cube tray is filled with 75.0 g of water. After the filled tray reaches an equilibrium temperature of 20.0°C, it is placed in a freezer set at −8.00°C to make ice cubes. Calculate the energy that must be removed from the water to make ice cubes at −8.00°C.',
        ref: 'Serway and Jewett, Physics for Scientists and Engineers, Chapter 19, Problem 37 (part b), Section 19.3.',
        fig: 'ge4curve',
        given: ['m = 0.0750 kg (75.0 g ÷ 1000)', 'T<sub>i</sub> = 20.0 °C', 'T<sub>f</sub> = −8.00 °C', 'c<sub>w</sub> = 4186 J/(kg·°C)', 'L<sub>f</sub> = 3.33 × 10<sup>5</sup> J/kg', 'c<sub>ice</sub> = 2090 J/(kg·°C)'],
        required: 'Q<sub>removed</sub> = ?',
        rows: [
          ['Q<sub>1</sub>', 'm c<sub>w</sub> ΔT', 'Stage 1: water cools from 20.0°C to 0°C'], ['', '(0.0750 kg)(4186 J/(kg·°C))(−20.0 °C)<span class="note" style="display:block;margin:4px 0 2px">Note: ΔT = 0 °C − 20.0 °C = −20.0 °C. It is negative because the water is cooling (releasing heat). If you use ΔT as just 20.0 °C, put a negative sign in front, Q<sub>1</sub> = −m c<sub>w</sub> ΔT, to show that the water is still cooling.</span><span class="warnline" style="display:block;margin:6px 0 2px;font-size:15px;color:var(--hot)"><b>Warning:</b> Use a negative ΔT or a negative sign in front, <b>NOT BOTH</b>, or Q<sub>1</sub> comes out positive.</span>'], ['', '−6,279.00 J'],
          ['Q<sub>2</sub>', '−m L<sub>f</sub><span class="note" style="display:block;margin:4px 0 2px">Note: There is a negative sign in −m L<sub>f</sub> because the water is freezing, so it is releasing heat.</span>', 'Stage 2: water freezes at 0°C'], ['', '−(0.0750 kg)(3.33 × 10<sup>5</sup> J/kg)'], ['', '−24,975.00 J'],
          ['Q<sub>3</sub>', 'm c<sub>ice</sub> ΔT', 'Stage 3: ice cools from 0°C to −8.00°C'], ['', '(0.0750 kg)(2090 J/(kg·°C))(−8.00 °C)'], ['', '−1,254.00 J'],
          ['Q<sub>total</sub>', 'Q<sub>1</sub> + Q<sub>2</sub> + Q<sub>3</sub>', '&nbsp;'], ['', '(−6,279.00 − 24,975.00 − 1,254.00) J'], ['', '−32,508.00 J']
        ],
        answer: 'Q<sub>removed</sub> = 32,508.00 J<div class="note" style="margin-top:8px">Note: The negative sign in −32,508.00 J means that heat is removed from the water. Since the symbol Q<sub>removed</sub> already says this, the sign is dropped to avoid redundancy.</div>' } }),
    { kind: 'check', id: 'cc4', part: 'p4' },

    // ---------- PART 5 ----------
    { kind: 'upload', id: 'p5.ex', part: 'p5', title: 'Exercises',
      exercises: [
        { id: 'ex1', text: 'During a bout with the flu an 80 kg man ran a fever of 39.0°C instead of the normal body temperature of 37.0°C. Assuming that the human body is mostly water, how much heat is required to raise his temperature by that amount?' },
        { id: 'ex2', text: 'How much heat is required to convert 18.0 g of ice at −10.0°C to steam at 100.0°C? Express your answer in joules.',
          special: 'In the Given section of your paper, draw the heating curve for this problem (temperature on the vertical axis, heat added on the horizontal axis).' }
      ] }
  ];

  return { review, lesson };
})();
if (typeof module !== 'undefined') module.exports = CONTENT; else window.CONTENT = CONTENT;
