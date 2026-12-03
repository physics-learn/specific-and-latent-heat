// Lesson script. Student-facing text lives here; answers never do.
const CONTENT = (() => {
  const S = (id, part, title, voice, body, o = {}) => Object.assign({ kind: 'screen', id, part, title, voice, body }, o);

  const review = [
    S('r.heat', 'R', 'Quick recall: heat and temperature',
      'Say it in your own words first: heat flows because of a temperature difference. Then notice what matters for this lesson: mass.',
      `<p><b>Heat</b> flows because of a temperature difference. <b>Temperature</b> tells how hot; heat tells how much energy moved.</p>
       <p>Every mass in this lesson is in <b>kilograms</b>, even when a problem gives grams.</p>`, { ask: 'a.r.heat' }),
    S('r.dT', 'R', 'Finding the change in temperature',
      'The order of subtraction decides the sign later, so never flip it.',
      `<p class="eq">ΔT = T<sub>f</sub> − T<sub>i</sub></p><p>Ice water warming to room temperature: ΔT is positive. Hot soup cooling: ΔT is negative.</p>`, { ask: 'a.r.dT' }),
    S('r.three', 'R', 'Three things heat depends on',
      'Take the factors one at a time and keep the other two fixed. The third one is the surprise from the opening.',
      `<ul><li>The <b>mass</b> of the material: a full pot takes longer to heat than half a pot.</li>
       <li>The <b>temperature change</b>: warming to 40 °C takes less than bringing it to a boil.</li>
       <li>What the material is <b>made of</b>: equal masses can need different heat for the same change.</li></ul>`, { ask: 'a.r.three' }),
    S('r.c', 'R', 'Specific heat capacity',
      'How much heat does one kilogram need to warm by one kelvin? Every substance has its own value, like a fingerprint.',
      `<p><b>Specific heat capacity, c</b>: the heat needed by 1 kg of a substance to warm by 1 K.</p>
       <table class="t"><tr><th>Substance</th><th>c in J/(kg·K)</th></tr>
       <tr><td>Water</td><td>4186</td></tr><tr><td>Ethyl alcohol</td><td>2400</td></tr><tr><td>Aluminum</td><td>900</td></tr>
       <tr><td>Iron</td><td>448</td></tr><tr><td>Copper</td><td>387</td></tr><tr><td>Lead</td><td>128</td></tr></table>
       <p><b>High c</b>: a lot of heat for a small temperature change. <b>Low c</b>: a little heat and the temperature jumps.</p>`, { ask: 'a.r.c' }),
    S('r.phase', 'R', 'Ice, water, and steam differ',
      'The most common slip in later problems is using 4186 for everything. Circle the phase in the problem before picking c.',
      `<p>The <i>same substance</i> has a <i>different</i> specific heat in each phase.</p>
       <table class="t"><tr><th>Water in its</th><th>c in J/(kg·K)</th></tr><tr><td>Ice phase</td><td>2090</td></tr><tr><td>Liquid phase</td><td>4186</td></tr><tr><td>Steam phase</td><td>2010</td></tr></table>
       <p class="callout">Always use the value for the phase the substance is in during that stage.</p>`, { ask: 'a.r.phase' }),
    S('r.eq', 'R', 'The heat equation',
      'Heat grows with mass, with the temperature change, and with c, so the three multiply. Check the units: kg × J/(kg·K) × K leaves joules.',
      `<p class="eq">Q = m c ΔT</p>
       <ul><li><b>Q</b>: heat that enters or leaves, in joules (J). Positive if absorbed, negative if released.</li>
       <li><b>m</b>: mass, in kilograms.</li><li><b>c</b>: specific heat capacity of the material and its phase.</li>
       <li><b>ΔT</b>: final minus initial. One degree Celsius of change equals one kelvin.</li></ul>
       <p>Heat that changes the temperature is called <b>sensible heat</b>, because a thermometer can sense it.</p>`, { ask: 'a.r.eq' }),
    S('r.ge1', 'R', 'Guided Example 1',
      'Let me do this one with you. Reveal one line at a time and check each line against what you would write.', '',
      { walk: {
        problem: 'In an effort to stay awake for an all-night study session, a student makes a cup of coffee by first placing a 200 W electric immersion heater in 0.320 kg of water. How much heat must be added to the water to raise its temperature from 20.0°C to 80.0°C?',
        ref: 'Freedman, Young, and Ford, Sears and Zemansky\'s University Physics, Chapter 17, Problem 17.24 (part a only), Section 17.5.',
        steps: ['<b>Given:</b> m = 0.320 kg, T<sub>i</sub> = 20.0 °C, T<sub>f</sub> = 80.0 °C, c = 4186 J/(kg·°C) for liquid water',
                '<b>Required:</b> Q, the heat added',
                '<b>Solution:</b> Q = m c (T<sub>f</sub> − T<sub>i</sub>) = (0.320)(4186)(80.0 − 20.0)',
                '<b>Answer:</b> Q = 80,371.20 J'] } }),
    S('r.sign', 'R', 'Heating adds, cooling removes',
      'A negative answer is not a mistake. It is information about direction.',
      `<p>The sign of ΔT decides the sign of Q.</p>
       <p><b>Heating</b>: ΔT &gt; 0 and Q &gt; 0, energy <i>enters</i> the object.<br><b>Cooling</b>: ΔT &lt; 0 and Q &lt; 0, energy <i>leaves</i> the object.</p>
       <p>When a problem asks for the heat <i>input</i> to something else, the answer is the size of the heat the first object lost.</p>`, { ask: 'a.r.sign' }),
    S('r.ge2', 'R', 'Guided Example 2',
      'This is the first cooling problem, so watch the sign. The water loses energy, but the question asks about the skin.', '',
      { walk: {
        problem: 'What is the amount of heat input to your skin when it receives the heat released by 25.0 g of water initially at 100.0°C, when it is cooled to skin temperature (34.0°C)?',
        ref: 'Freedman, Young, and Ford, Sears and Zemansky\'s University Physics, Chapter 17, Problem 17.46 (part b), Section 17.6.',
        steps: ['<b>Given:</b> m = 25.0 g × (1 kg / 1000 g) = 0.0250 kg, T<sub>i</sub> = 100.0 °C, T<sub>f</sub> = 34.0 °C, c = 4186 J/(kg·°C)',
                '<b>Required:</b> heat input to the skin',
                '<b>Solution:</b> Q<sub>water</sub> = m c (T<sub>f</sub> − T<sub>i</sub>) = (0.0250)(4186)(34.0 − 100.0) = −6,906.90 J, so the water loses 6,906.90 J',
                '<b>Answer:</b> The skin receives 6,906.90 J, the opposite sign of the water\'s Q'] } })
  ];

  const lesson = [
    // ---------- PART 1 ----------
    S('p1.hook', 'p1', 'When the temperature stops rising',
      'Remember the second puzzle from the opening? Heat goes in, yet at certain moments the thermometer simply stops. Describe the graph in words before we name anything.',
      `<p>Heat ice at a steady rate:</p>
       <ul><li>The temperature <b>rises</b>.</li><li>At <b>0 °C it stops</b>, though heat keeps flowing.</li><li>It <b>rises again</b> after all the ice has melted.</li></ul>
       <p>Boiling water holds at <b>100 °C</b> however high the flame.</p>`, { fig: 'curveQual', ask: 'a.p1.hook' }),
    S('p1.names', 'p1', 'Six phase changes',
      'Start from things you have seen every day, then attach the vocabulary. Dry ice never makes a puddle, and frost on a freezer wall is its opposite.',
      `<table class="t">
        <tr><td><b>Melting</b></td><td>an ice cube in a drink</td></tr>
        <tr><td><b>Freezing</b></td><td>water in an ice tray</td></tr>
        <tr><td><b>Vaporization</b></td><td>a pot of water boiling</td></tr>
        <tr><td><b>Condensation</b></td><td>droplets on a cold glass</td></tr>
        <tr><td><b>Sublimation</b></td><td>dry ice turning straight into gas</td></tr>
        <tr><td><b>Deposition</b></td><td>frost forming on freezer walls</td></tr></table>
       <p class="note">The calculations in this lesson use melting, freezing, vaporization and condensation only.</p>`, { fig: 'phases', ask: 'a.p1.names' }),
    S('p1.dir', 'p1', 'Which changes take heat in?',
      'Look at the arrows in the picture. Red arrows are the changes that absorb heat; blue arrows release heat. Each red change has a blue opposite.',
      `<ul><li><span class="hot">Red</span>: melting, vaporization, sublimation. They <b>absorb</b> heat.</li>
       <li><span class="cold">Blue</span>: freezing, condensation, deposition. They <b>release</b> heat.</li></ul>
       <p>A change and its opposite use the same temperature, with the heat flowing in opposite directions.</p>`, { fig: 'phases', ask: 'a.p1.dir' }),
    S('p1.plateau', 'p1', 'Reading the flat segments',
      'The sloping segments are where temperature rises. The flat segments are where something else is happening. Heat is still entering, so the energy goes somewhere else.',
      `<p>A <b>flat segment</b> does not mean heat stopped. It means heat keeps entering while the temperature stays fixed.</p>
       <p>Two new names, only named for now:</p>
       <ul><li><b>L<sub>f</sub></b>, latent heat of fusion: heat per kilogram to melt a solid</li>
       <li><b>L<sub>v</sub></b>, latent heat of vaporization: heat per kilogram to boil a liquid</li></ul>`, { fig: 'curveQual', ask: 'a.p1.plateau' }),
    S('p1.energy', 'p1', 'Where does the energy go?',
      'Picture a crowd holding hands. Warming makes everyone jog faster. Melting is people letting go of each other\'s hands. The motion is unchanged, but the grip is gone.',
      `<p>In a change of state, the heat <b>loosens the bonds</b> between particles instead of speeding them up.</p>
       <p>Temperature tracks how fast the particles move. If the heat is not speeding them up, the temperature cannot rise.</p>`, { fig: 'particles', ask: 'a.p1.energy' }),
    S('p1.points', 'p1', 'Melting and boiling points',
      'These two temperatures tell you which stage you are in. Freezing and melting share one temperature, and so do condensation and boiling.',
      `<table class="t"><tr><th>Substance</th><th>Melts at</th><th>Boils at</th></tr>
        <tr><td>Water</td><td>0 °C</td><td>100 °C</td></tr><tr><td>Ethyl alcohol</td><td>−114 °C</td><td>78 °C</td></tr><tr><td>Lead</td><td>327.3 °C</td><td>1750 °C</td></tr></table>
       <p class="note">Values are for normal atmospheric pressure.</p>`, { ask: 'a.p1.points' }),
    { kind: 'check', id: 'cc1', part: 'p1' },

    // ---------- PART 2 ----------
    S('p2.latent', 'p2', 'Specific latent heat',
      'Give the definition in words. The energy seems to disappear because the thermometer shows no change. Notice the unit has no kelvin in it. Why not?',
      `<p>"Latent" means <b>hidden</b>: the heat goes in, but the thermometer does not move.</p>
       <p>An ice cube dropped into a drink takes energy from the drink to melt, while the cube itself stays at 0 °C the whole time.</p>`, { ask: 'a.p2.latent' }),
    S('p2.beaker', 'p2', 'Ice melting in a beaker',
      'Watch the thermometer, not the ice. Ask yourself where the heat is going.',
      `<p>Heat keeps flowing in. The cubes melt one after another, yet the thermometer reads <b>0 °C</b> the whole time.</p>
       <p>The heat is breaking bonds between particles, so it is counted with <b>Q = mL<sub>f</sub></b>. There is no temperature change to include.</p>`, { fig: 'beaker', ask: 'a.p2.beaker' }),
    S('p2.table', 'p2', 'Latent heat of some substances',
      'Read one row aloud: 3.33 × 10⁵ means 333,000 joules for every kilogram of ice that melts. Then look for the pattern across the rows.',
      `<table class="t"><tr><th>Substance</th><th>L<sub>f</sub> in J/kg</th><th>L<sub>v</sub> in J/kg</th></tr>
        <tr><td>Water</td><td>3.33 × 10⁵</td><td>2.26 × 10⁶</td></tr><tr><td>Ethyl alcohol</td><td>1.04 × 10⁵</td><td>8.54 × 10⁵</td></tr><tr><td>Lead</td><td>2.45 × 10⁴</td><td>8.70 × 10⁵</td></tr></table>
       <ul><li>Each substance has its <i>own</i> L<sub>f</sub> and L<sub>v</sub>.</li><li>For each substance, <b>L<sub>v</sub> is larger than L<sub>f</sub></b>.</li></ul>
       <p class="callout">Why: boiling pulls the particles completely apart, but melting only loosens them a little, so they stay close together.</p>`, { ask: 'a.p2.table' }),
    S('p2.eq', 'p2', 'The latent heat equation',
      'Compare this with Q = mcΔT. The mass is still there, but the specific heat and the temperature change are replaced by one table value.',
      `<p class="eq">Q = m L</p>
       <ul><li><b>Q</b>: heat absorbed or released during the phase change, in joules</li><li><b>m</b>: mass that changes phase, in kilograms</li>
       <li><b>L</b>: specific latent heat, in J/kg. Use L<sub>f</sub> for melting and freezing, L<sub>v</sub> for boiling and condensing.</li></ul>
       <p>Melting 1.00 kg of ice at 0 °C takes about <b>333,000 J</b>, the heat that would warm that water by roughly 80 K.</p>
       <p>Heat that changes the phase without changing the temperature is called <b>latent heat</b>.</p>`, { ask: 'a.p2.eq' }),
    S('p2.sign', 'p2', 'Absorbed or released?',
      'This extends the sign idea from the review to phase changes. A negative sign in front of mL means the substance is releasing energy.',
      `<table class="t"><tr><th>Phase change</th><th>Heat</th><th>Sign of Q</th></tr>
        <tr><td>Melting</td><td class="hot">absorbed</td><td>+ m L<sub>f</sub></td></tr><tr><td>Vaporizing</td><td class="hot">absorbed</td><td>+ m L<sub>v</sub></td></tr>
        <tr><td>Freezing</td><td class="cold">released</td><td>− m L<sub>f</sub></td></tr><tr><td>Condensing</td><td class="cold">released</td><td>− m L<sub>v</sub></td></tr></table>
       <p>A freezer pulls heat out of water as it freezes. Steam gives heat to your skin as it condenses on it.</p>`, { ask: 'a.p2.sign' }),
    { kind: 'check', id: 'cc2', part: 'p2' },

    // ---------- PART 3 ----------
    S('p3.road', 'p3', 'The heating curve roadmap',
      'This is the map you will use for the rest of the lesson. Walk along the curve from the lower left. Click each stage to see what it uses.',
      `<p>Slanted pieces: the temperature changes, so use <b>mcΔT</b>. Flat pieces: the temperature is fixed, so use <b>mL</b>.</p>
       <p class="note">The widths are not to scale. The flat piece at 100 °C is really much longer than the one at 0 °C.</p>`, { fig: 'roadmap', ask: 'a.p3.road' }),
    S('p3.rule', 'p3', 'Which equation applies here?',
      'Turn the roadmap into a decision rule you can run in your head before touching the calculator.',
      `<p class="callout">Ask one question for every stage: <b>Is the temperature changing, or fixed at a melting or boiling point?</b></p>
       <ul><li>Changing: <b>Q = mcΔT</b> with the c of that phase.</li><li>Fixed: <b>Q = mL</b> with L<sub>f</sub> or L<sub>v</sub>.</li></ul>
       <p>Using mcΔT on a flat stage gives a heat of zero, because ΔT is zero. The rule prevents that.</p>`, { ask: 'a.p3.rule' }),
    S('p3.stair', 'p3', 'The staircase method',
      'This method works for any path, and you will use it in every remaining problem. Each stage is one step and the total is the sum of the steps.',
      `<ol><li><b>Sketch</b> the path from start to end temperature.</li><li><b>Mark</b> the melting and boiling points it crosses.</li>
       <li><b>Slanted</b> step: mcΔT with the right c.</li><li><b>Flat</b> step: mL with the right L.</li>
       <li><b>Add</b> all steps: Q<sub>total</sub> = Q<sub>1</sub> + Q<sub>2</sub> + …</li></ol>
       <p>Write the mass in kilograms once at the start and reuse it, since the mass is the same in every stage.</p>`, { fig: 'stair', ask: 'a.p3.stair' }),
    S('p3.short', 'p3', 'Shorter paths, same method',
      'The staircase shrinks or grows to fit the problem, but the method does not change. Count only the stages you cross.',
      `<table class="t"><tr><th>Path</th><th>Stages</th></tr>
        <tr><td>Ice at 0 °C to warm</td><td>melt, then warm</td></tr><tr><td>Cold water to steam at 100 °C</td><td>warm, then boil</td></tr>
        <tr><td>Ice below 0 °C to water below 100 °C</td><td>warm, melt, warm</td></tr><tr><td>Liquid to vapor at its boiling point</td><td>warm, then vaporize</td></tr></table>
       <p>Starting or ending partway? ΔT is the temperature difference you actually travel, not the whole stage.</p>`, { ask: 'a.p3.short' }),
    S('p3.rev', 'p3', 'Cooling and freezing in reverse',
      'There is no new equation here, only a reversed direction. A freezer making ice is a staircase going down.',
      `<p>Water at room temperature in an ice tray: the freezer <b>cools</b> it to 0 °C, <b>freezes</b> it at 0 °C, then <b>cools the ice</b>.</p>
       <ul><li>Every Q is <b>negative</b>: heat leaves.</li><li>ΔT is negative on slanted steps.</li><li>Freezing and condensing use <b>− mL</b>.</li></ul>
       <p>A refrigerator is simply a machine that removes this heat.</p>`, { fig: 'reverse', ask: 'a.p3.rev' }),
    { kind: 'check', id: 'cc3', part: 'p3' },

    // ---------- PART 4 ----------
    S('p4.intro', 'p4', 'Now you solve, with the steps locked',
      'Here is how this goes. I will not hand you the answer. Each step stays locked until the one before it is correct. Early on I guide a lot, then less and less.',
      `<p>You will solve three problems in this part:</p>
       <ol><li><b>Guided Example 3</b>: every step is prompted.</li><li><b>Guided Example 4</b>: fewer prompts, and the path runs in reverse.</li><li><b>Your turn</b>: numbers that belong only to you.</li></ol>
       <p class="callout">Before any calculator work, decide for each stage whether the temperature is changing or fixed.</p>`, { ask: 'a.p4.rule' }),
    { kind: 'builder', id: 'p4.ge3', part: 'p4', builder: 'ge3', title: 'Guided Example 3' },
    { kind: 'builder', id: 'p4.ge4', part: 'p4', builder: 'ge4', title: 'Guided Example 4' },
    { kind: 'builder', id: 'p4.yt', part: 'p4', builder: 'yt', title: 'Your turn' },
    { kind: 'check', id: 'cc4', part: 'p4' },

    // ---------- PART 5 ----------
    { kind: 'upload', id: 'p5.ex', part: 'p5', title: 'Exercises',
      exercises: [
        { id: 'ex1', text: 'During a bout with the flu an 80 kg man ran a fever of 39.0°C instead of the normal body temperature of 37.0°C. Assuming that the human body is mostly water, how much heat is required to raise his temperature by that amount?',
          checklist: ['My Given section shows the mass in kilograms and both temperatures.', 'I wrote ΔT as final minus initial and used the c of the right phase.', 'Units are on every line and the answer is in joules.'] },
        { id: 'ex2', text: 'How much heat is required to convert 18.0 g of ice at −10.0°C to steam at 100.0°C? Express your answer in joules.',
          special: 'In the Given section of your paper, draw the heating curve for this problem (temperature on the vertical axis, heat added on the horizontal axis).',
          checklist: ['My Given section includes my own hand-drawn heating curve for this problem, with the start point and the end point marked.', 'Each piece of my curve is labeled with its equation and the c or L I will use.', 'I converted 18.0 g to kilograms once in the Given and reused it.', 'Units are on every line, I added all the stages, and the answer is in joules.'] }
      ] }
  ];

  return { review, lesson };
})();
if (typeof module !== 'undefined') module.exports = CONTENT; else window.CONTENT = CONTENT;
