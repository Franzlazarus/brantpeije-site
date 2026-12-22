'use strict';

(() => {
  const page = document.querySelector('#carillon');
  const audio = page.querySelector('audio');
  const instrument = page.querySelector('.instrument');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  // Derived from improvisatie.mp3. Each row gives the onset in milliseconds,
  // a group of recurring partials, intensity and the decay sampled every 80 ms.
  // A fixed transcription keeps this working over file: and after any seek.
  const strikes = [
    [706,0,100,"zwusqonmljhgedcba987666544443333322222"],
    [2291,9,90,"zuqnjgeb865443333333222222222221111111"],
    [2291,7,67,"zvrolifdb98765545554444443333333332222"],
    [3031,8,100,"zrlgda87543322221111111001"],
    [3031,6,79,"zsnjhfdb976544433222221111111111111111"],
    [3761,7,81,"ztokgdb9887654333333333222222111111111"],
    [3761,9,80,"zsplifc9766555445444443333333322222222"],
    [5226,0,100,"zwtromlkjhfedba98887665543333222222222"],
    [5226,17,61,"zrjc753322111111111"],
    [6741,7,85,"ztqnkhfdb96555444444433333333322222222"],
    [6741,9,83,"zvrokheb965433333333222222222211111111"],
    [7511,8,100,"zpida764322111111111"],
    [7511,6,100,"ztpmjhfec97665544332221111111111111111"],
    [8251,7,88,"zvtrpnkheb98766554332222211111111"],
    [8251,9,74,"ztpmifca864444334333333332222222222211"],
    [8981,10,100,"ztpmkigeca8876655443333222222222111111"],
    [9731,9,92,"zuqnkheca87654332333222222222111111111"],
    [9731,4,77,"zrkhhihfca9876654555544444433222211111"],
    [11281,9,68,"zsnjgca8654433333333322222211111"],
    [11281,12,46,"zxvrmigdca9876556554333222211111111111"],
    [12731,1,100,"ztqomkjigfedcba98876665554443322222211"],
    [14236,17,76,"znf9532222111101"],
    [14236,15,68,"zrlgda87653322222221111111111111111111"],
    [14941,16,100,"zqjd965432111111111111"],
    [14941,14,65,"zxsniea76544333222221111111"],
    [15646,15,82,"zrkgca878754333222211111111111111111"],
    [16361,5,84,"zywtqnljhgeca9887655444332222222222222"],
    [16361,9,77,"zvrnkgda765555555544444332111111111111"],
    [17696,7,87,"zsolifda765554433222211111111"],
    [17696,9,58,"ztpmjgda755444444443333333222211111111"],
    [18356,6,100,"zsnkhfdb976554433222211111111111"],
    [18356,8,87,"zpjeb98754321111111111"],
    [18966,5,71,"zywrliheca9866555655555444444332222221"],
    [18966,0,62,"zyxwvutsrqponmljhfeca99887776555554444"],
    [20516,5,78,"zuqnjfdb975444443322222111111111111111"],
    [20516,7,46,"zvromjhfda7666666655332222111111111111"],
    [21266,14,93,"zqkgdbbcb9764332221111111111"],
    [21731,10,100,"zqkfca98766555444444433322211111111111"],
    [21806,12,98,"zngc97643322111111111111111111"],
    [21956,6,100,"zvqmieba99764333222211111"],
    [21956,8,89,"zrlheba8765543444433333332222222222221"],
    [23261,12,100,"zpieb8653222122111111111111111111111"],
    [23261,16,91,"zsmhecb9765544444333333222111111111111"],
    [24541,12,97,"zpjfc9899988777543221111111111"],
    [24541,16,95,"zumfa86543222111111111111"],
    [25221,12,100,"zumhda7543221111111111"],
    [25221,14,67,"zumgda765433222211111111"],
    [25931,0,87,"zwuttsqppomkihgecba9887665666554444444"],
    [25931,5,77,"zywvsomkigeca98654332221111111"],
    [25931,9,69,"zupomkihfecb98767766665544444443333333"],
    [27321,7,78,"zuqnjgedfeeddccbbaa9765433233322212221"],
    [27321,9,69,"zsnjgda9aaa998887776666554332222222222"],
    [28091,7,87,"zrmhebbccb8654322222111111111111111111"],
    [28091,9,66,"zrnkheddeddcbb976544333333333222222211"],
    [28751,7,68,"zld98654444333222222222222221111111111"],
    [28751,9,57,"zxwrmiec986554444444433333322211111111"],
    [28831,3,100,"zytnkjhfdba987554433332222111111111111"],
    [28831,12,95,"zxunieb97543221111111"],
    [30216,7,70,"zuqmjgecbbba87655665555544444433333333"],
    [30216,9,70,"zqlheb986543222212221111"],
    [31731,2,97,"zyxurpmkihgedca98877655443444332222222"],
    [31731,7,69,"zwtplifdccba87655555554444443333333322"],
    [33241,7,62,"zuqmjgeeffeedccbba97654433322222211111"],
    [33981,13,96,"zsmieca976432222111111"],
    [33981,7,77,"zsolifdaa98654333222222111111111111111"],
    [34481,5,84,"zyvqmigdcba987655555555544444433333333"],
    [34481,8,68,"zywsmheba8776544322322211111111111111"],
    [34706,10,100,"zsmheca9876554444444333333332222211111"],
    [34706,3,91,"zvpjiihecbaa97666655544444333322222222"],
    [36141,10,98,"zvqmkhfdca8766544332222111111111111111"],
    [36141,5,76,"zvrnjgeeefdbaa999aa9998887777654444333"],
    [36881,13,85,"zsmhda8776654322111"],
    [37256,11,87,"zuoid976544322221111111111"],
    [37621,5,93,"zqmjgecba98665544333322221111111111111"],
    [37621,9,76,"zuqmjgda765554444444433333222111111111"],
    [37621,7,74,"zvsqomjhfdcba8765666555554444433222222"],
    [39191,7,68,"zvrolhfdba9765565555544444433322222222"],
    [39191,9,62,"ztokhdb9765443333333332222222222221111"],
    [40521,7,70,"ztokhfca976654444443333333332222222222"],
    [40521,5,63,"zurnjfdba98765555544333222221111111111"],
    [40521,9,58,"zxwvqlgda76554455444443333333322222222"],
    [41951,9,74,"zuqmifc9765443333333333222222222221111"],
    [41951,7,63,"zuqnkhfcb98766555555544444433333333222"],
    [43296,5,70,"zywvrmjgeca876665555432222222211111111"],
    [43296,9,47,"zxwvtsrmjmlkjgdb8765432222222222221111"],
    [43376,7,86,"zwutrpnkhfdcba98764332222211111111111"],
    [44141,17,74,"zmf964222211"],
    [44141,15,65,"zrlheb976432111111111"],
    [44856,18,95,"zne8432111"],
    [44856,16,84,"zrkd9654321111111111"],
    [45576,17,94,"zld8544443333211"],
    [46246,12,100,"zpifc97654333322222222111111"],
    [46246,9,97,"zmea987555443322221111111"],
    [46246,1,81,"zvrponmkjihgfedba987766555444333233332"],
    [47671,14,91,"zpkgc974322211111111111111111111"],
    [49116,9,96,"zphc97654333222222222111111111111101"],
    [49116,1,76,"zsomkihgfeddcba98776555444433222222222"],
    [50241,19,73,"zkd864322222211111111"],
    [50581,17,89,"znf9632211111111111111"],
    [51301,16,99,"znhc8776433222111111101"],
    [51676,15,83,"ztnjhigc865543222222111111"],
    [52126,5,84,"zrnkhedba98777776666655554432222211111"],
    [52126,9,81,"zwtpmjgdb9876544332221111111"],
    [52126,7,70,"ztpljgecba98765433322111111111"],
    [53226,13,86,"zrlikjifb86543322111111111111"],
    [53411,14,63,"zvpkfc96433332221111111111111111"],
    [53591,13,77,"zupjeb97654332211111111111111111111"],
    [55221,13,100,"zsmhda75433222111111111"],
    [55221,7,81,"zvsqoljfc97665544444444433222222211111"],
    [55781,10,100,"zngc9876666666555544444433222222222222"],
    [55886,6,99,"zywsnkgdbabbba876543222222212221111111"],
    [55981,14,94,"ztnida76776665443222111111111111111111"],
    [56676,10,74,"zxwutspjfdcca8755565555444443333322222"],
    [56676,14,50,"zxvqlhda865444433333333222222222111111"],
    [56756,2,100,"zwutrokihggedcaa9aaa999988877655444443"],
    [58291,10,100,"zsnhdcba865433222221111111111"],
    [58291,14,87,"zsnifeffca98765432111111111"],
    [58291,2,86,"zxvspnljgecbaa988776655554443333222222"],
    [58831,12,99,"zohdba87543322222221111111101"],
    [58831,9,76,"zqkhfdbba88765543332222211111111111111"],
    [59006,0,100,"zxusrqponljhgfedcbba998776655544333332"],
    [59006,15,67,"znhda87665432221111111"],
    [59786,13,78,"zrlgc9765443322112111111111111111"],
    [61326,12,100,"zpieb976777666543222111111111111111111"],
    [61326,3,92,"zxupmkhfdb9765544333332222222221111111"],
    [61326,9,91,"zrnlifecbbcbba976543322211111111"],
    [62111,12,97,"zohda764332222222211111111111111111111"],
    [62111,9,65,"zxtojgdb9754332233221111111111"],
    [63341,13,56,"zvvusrqokgfhgfc97554554444433222111111"],
    [63341,14,40,"zxvusrpomlkjifb876444433211111"],
    [63591,13,94,"zuojeb99998754332333222221111111"],
    [64131,12,100,"zme9754433222111111111111"],
    [64291,2,100,"ztqnljihgfedcbaa9987765544433322222211"],
    [64291,7,77,"zsnjhfdccddccbba9877655433222221111111"],
    [65101,7,87,"zvrnkigfecb9876554433222111111111111"],
    [65101,13,70,"zrlfb8654332221111"],
    [67656,5,100,"zuroljhgfdca98776544443322222111111111"],
    [67656,3,96,"zwtpnljhfeca98776554443332222222222222"],
    [67656,10,80,"zuromljigfffecb98766544333233322222222"],
    [68541,10,70,"zqkfb9754322111111111111111111"],
    [70066,10,100,"zupmjheb999876544333333322222111111111"],
    [70661,9,100,"zqhb87655444444433333222111111"],
    [70841,3,100,"zvqljigebaa976555433332221111111111111"],
    [70841,7,90,"zwsokhecbbccbb987654332222222211111111"],
    [70841,12,89,"zuojeb876766655433222111111111"],
    [71671,12,64,"zrlgda97654433222222111111111111111111"],
    [71671,7,61,"zupkgeca976543344333333332222222222221"],
    [71671,3,52,"zromkihgfedcba987766555455554444444333"],
    [73076,7,100,"ztpmljhgedcb98765666655544333222111111"],
    [73786,2,100,"zuroljhfeedba9887665544333323332221111"],
    [73786,13,70,"zsnhda87887776664332221111111111111"],
    [74601,7,76,"zqkfca87665433222222222211111111111111"],
    [74601,13,62,"zsmgc86543322111111111111111111"],
    [76166,7,78,"zuqmjgedeeddcba8765443322222222211111"],
    [76166,13,71,"zrkfb7676665554322211111"],
    [76891,7,62,"ztokheca976654433223322221111111111111"],
    [76891,13,62,"zpjd9754433221111111111111"],
    [78566,3,100,"zyvromkigdb987665544443332222222222222"],
    [78566,5,99,"zrnljgfeeffeedb98766544333333332222222"],
    [78566,10,91,"zuqnljihhiigecb98765544332222222222222"],
    [79341,10,88,"zrlheb986543222111111111111111111"],
    [79341,5,66,"zuroliecba9865544444444433333333322222"],
    [80971,10,98,"zrmigedb965433332222222221111111111111"],
    [80971,5,94,"zspnkhedbcdca9865544332222211111111111"],
    [81651,17,87,"zrmga7422111111111"],
    [81776,0,100,"zurpnmmljigfecba9887765544333332222222"],
    [81776,5,89,"zqmmmkgcbcc988886666655544433222211111"],
    [84411,17,56,"zme8433333222222111111111"],
    [84411,15,39,"zuojffgfeedcba754454444333333222211111"],
    [85181,17,76,"zoga632121111111"],
    [86006,17,39,"zne853211"],
    [86006,15,38,"ztpmkigedba976555555444433333322222222"],
    [87461,17,59,"zld8432222222221111111111"],
    [87461,0,48,"zuronljihgfecba99899987655444333322232"],
    [87461,15,47,"ztnieefeedba875544444433222111111"],
    [88201,17,63,"zme85322222111111"],
    [90461,6,93,"zxtojfefecb975433333332211111"],
    [90461,17,82,"zld86766655543211111111111"],
    [91001,12,81,"zvrojeb865655554443221111"],
    [91001,17,79,"zqnje963222222211111"],
    [91211,17,60,"zjb6421221111111"],
    [91211,12,38,"zwrnjgecdddcbb987654433322322222222221"],
    [91981,17,78,"zoga63211"],
    [91981,12,72,"zohda754322111111111111111"],
    [93406,6,79,"zpjfcabcbbaa97654444443222222222111111"],
    [93406,17,79,"zmf9666655554432111111111111111111"],
    [93966,12,75,"zvvutlhda878877765433222111111111"],
    [93966,17,63,"zttsmf964333322222222111111111111111"],
    [94181,17,70,"zkc74222221111111111111101"],
    [94951,17,78,"zjc74333333322111111111111111"],
    [94951,12,74,"zsmieb9754333322222111111111"],
    [95441,13,82,"zngb87654454444433333322222111111"],
    [95441,15,52,"ztlfba88766653322222211111"],
    [95556,0,99,"zyvtrpponljhgfecba98766554444433333322"],
    [95556,5,66,"zwurmiijhedddba99865565544433322221111"],
    [95636,17,74,"zld8532332222221111111111"],
    [96366,13,67,"zrlgcaaaa998876432221111111111111111"],
    [96366,17,64,"zqic74444433333211"],
    [97106,17,77,"zoga642111"],
    [97106,13,56,"zpida75322111111111111111111"],
    [98621,17,87,"zle97877665553211211"],
    [98621,13,72,"zwsnid96543322222221111111"],
    [99161,17,86,"zsrmfa64222211"],
    [99341,17,67,"zld8532222111111"],
    [100041,16,100,"zrkgeddb9755443322221111111111111111"],
    [100041,6,100,"zxtojea8788776655554444344433222221111"],
    [100571,12,96,"zxrid976433222222222111111111111111111"],
    [100571,8,95,"zqjd97654333222222211111"],
    [100736,2,96,"zyxvutsrpnmlkkjhgfedddcbba998888776544"],
    [100736,14,95,"zoidb865433222222222111111111111111111"],
    [101996,10,77,"zxwutsoligihhgfeeddb976544433322221111"],
    [101996,14,61,"zxvusqlgc9aa998865433221111111"],
    [102201,14,76,"zsmida7666655532211111"],
    [102201,10,68,"zwspmkihkjihggfec976555544333332211111"],
    [102971,10,100,"zsmjgda865433322221111111"],
    [102971,14,76,"zqjea75433211111"],
    [103481,7,85,"zsnjhfdbaa9988998887776655555554444443"],
    [103481,9,72,"zxwvrnjgdcbbbbbaa999888765665555544444"],
    [103556,5,67,"zywsplgdba9876544332222212221111111111"],
    [103661,15,59,"zupjfc98654444443321111111111111"],
    [104761,7,72,"zwwvtqnkhfgggfeeddccba9875445544444433"],
    [104761,9,51,"zxwvtpkgdceddccbbaa9998765455544444433"],
    [104971,9,58,"zvrmifdeeeddccbaaa99876555555444443211"],
    [104971,7,51,"zwuroliikjjihggffdb9987655655555444322"],
    [105701,7,82,"zuqommmlieba98767776666555432222211111"],
    [105701,9,79,"zsnkhecdddc987656665555444221111111111"],
    [106281,7,81,"zmea876555555544433321111111111110111"],
    [106376,3,95,"zyxsnlkheba987655443332222222221111111"],
    [106376,12,88,"zxtnjgda864333333222111111111111111111"],
    [107141,9,77,"zuqlhdb86433333332221111111111"],
    [107141,7,69,"zuqnkifdb87665543333222222222222111111"],
    [107866,13,94,"zrkfb867766655554444433332222222222111"],
    [108421,14,96,"zqjd97655543221111001"],
    [108621,13,100,"zrlhda77777666433233222222111111111111"],
    [109151,12,100,"zskda865322222222222111111"],
    [109321,2,100,"zuqnkigfeedcba988776677666655544433222"],
    [109321,7,79,"zyvqmiecccdccba98765666655554333333322"],
    [110181,13,72,"zupkfb86776666555433333333211111111111"],
    [110181,7,66,"ztpmkigeccddccbba976676666543333333322"],
    [110516,7,35,"zyvrnoponmlkjifdefeddccba9aa9998876666"],
    [110986,13,84,"zuojea75555554443211111111111111111111"],
    [110986,2,72,"zyxvutsqomkigedba987776554433333333222"],
    [111891,13,67,"zngb85433333222221111111111111111111"],
    [111891,7,56,"zywrmhdcddccbba98778777766665555544444"],
    [112716,13,58,"ztnhc865555544444333333222221221111111"],
    [112716,7,53,"zuqnjgeccddccbbaa987888776543222221111"],
    [113556,13,69,"zsmgb854554444432222222211111111111111"],
    [113556,7,66,"zsokhfcaabbaaa986544333222211211111111"],
    [114391,7,59,"zsnjgdb98776554433333332211111111111"],
    [114391,13,55,"zqkea75455444443333332222211111111111"],
    [115216,13,86,"zqkea755555443211111111111"],
    [116011,3,100,"zuqmjheca98765443333333332222222222222"],
    [116011,10,75,"ztpmkihfeddedca98765666555444444433333"],
    [116906,10,65,"ztplhfdbabbbaa987887776666555544433322"],
    [116906,5,55,"zsnjgdcbdcccba877887776654334443333222"],
    [117666,5,52,"zwtqmjhghihggfecaa99876665443444433222"],
    [118431,10,80,"zvrnkhfedccb98766555554433222222221111"],
    [118431,5,57,"zqmjgdba9aa98776544544444322211111"],
    [119231,3,100,"zuplifda9765443322222211111111111111"],
    [120076,13,67,"zrlfb85433322111111111111"],
    [120076,18,44,"zoga6323322222211111111111"],
    [120831,18,38,"znf95323222222211111111111111"],
    [121616,18,54,"zlc631111111111"],
    [121616,10,40,"zme96444443333333322222222221111111111"],
    [122396,3,95,"zxtokhec9765433221111111111"],
    [122396,2,78,"zwtqoljhfedcba987665544433322222221111"],
    [123306,18,39,"zohc9643333332222221111"],
    [124191,18,45,"zpida8643211111"],
    [124191,10,35,"zqjfc98654333221111111111111111111"],
    [126121,18,37,"zohc86422111"]
  ];
  const envelope = text => [...text].map(c => parseInt(c,36) / 35).concat(0);
  const bells = new Map([...page.querySelectorAll('.bell')].map(node => [
    Number(node.dataset.note), {
      node,
      casting: node.querySelector('.casting'),
      colour: node.querySelector('.sound'),
      clapper: node.querySelector('.tongue'),
      echo: node.querySelector('.echo'),
      side: node.transform.baseVal.getItem(0).matrix.e < 500 ? 1 : -1,
      events: []
    }
  ]));
  for (const [ms, key, strength, tail] of strikes) {
    bells.get(key).events.push({
      time:ms / 1000, velocity:strength / 100,
      decay:envelope(tail)
    });
  }

  // The score follows the recording. Live strikes have their own clock and
  // continue to ring when the recording is stopped, paused or scrubbed.
  function levelAt(event,age) {
    if (!event || age < 0) return 0;
    const tick = age / .08, i = Math.floor(tick);
    if (i >= event.decay.length-1) return 0;
    return event.velocity * (event.decay[i]*(1-(tick-i)) + event.decay[i+1]*(tick-i));
  }

  function paint(bell, time, now) {
    const {events, clapper, casting, colour, echo} = bell;
    const reach = reduce.matches ? 0 : .075;
    const strike = events.findLast(event => event.time <= time + reach);
    const recordedAge = strike ? time - strike.time : Infinity;
    if (bell.live && now-bell.live.time >= (bell.live.decay.length-1)*.08) bell.live=null;
    const liveAge = bell.live ? now-bell.live.time : Infinity;
    const age = Math.min(recordedAge,liveAge);
    const level = Math.max(levelAt(strike,recordedAge),levelAt(bell.live,liveAge));
    if (!level && age >= 0) {
      if (!bell.active) return;
      bell.active = false;
      colour.style.opacity = echo.style.opacity = 0;
      casting.removeAttribute('transform');
      clapper.removeAttribute('transform');
      return;
    }
    bell.active = true;
    colour.style.opacity = Math.min(1,level * 1.32);
    if (reduce.matches) {
      casting.removeAttribute('transform');
      clapper.removeAttribute('transform');
      echo.style.opacity = 0;
      return;
    }

    // Only the clapper pivots. The fixed bell flexes at the lip, then settles.
    const recoil = age < 0 ? (1+age/reach)**2 : Math.exp(-7*age) * Math.cos(19*age);
    clapper.setAttribute('transform','rotate(' + bell.side * 24 * recoil + ' 0 42)');
    const t = Math.max(0,age);
    const flex = .075 * level * Math.sin(t*46) * Math.exp(-3.2*t);
    casting.setAttribute('transform','translate(0 37) scale('+(1+flex)+' '+(1-flex*.25)+') translate(0 -37)');
    // An expanding second contour makes the resonance legible on small screens.
    const spread = 1 - Math.exp(-2.2*t);
    echo.setAttribute('transform','translate(0 52) scale('+(1+.55*spread)+' '+(1+.26*spread)+') translate(0 -52)');
    echo.style.opacity = age < 0 ? 0 : Math.min(1,level*1.6) * Math.max(0,1-t/1.35);
  }

  let raf, showScore=true;
  function draw() {
    cancelAnimationFrame(raf);
    if (page.hidden || document.hidden) return;
    const time = showScore ? audio.currentTime : -1;
    const now = performance.now()/1000;
    let ringing = false;
    for (const bell of bells.values()) {
      paint(bell,time,now);
      if (bell.live) ringing=true;
    }
    if (ringing || (!audio.paused && !audio.ended && !audio.seeking && !reduce.matches)) {
      raf=requestAnimationFrame(draw);
    }
  }

  // Load the small set of stereo samples only on this work. A script also
  // works in a file preview, where fetching a sibling MP3 may be blocked.
  const source = new URL('media/carillon-samples.js',document.currentScript.src);
  const english = document.documentElement.lang === 'en';
  let library, context, mixer, generation=0;
  const voices = new Set();
  function prepare() {
    if (!library) library = new Promise((resolve,reject) => {
      const tag=document.createElement('script');
      tag.src=source;
      tag.onload=()=>resolve(window.carillonSamples);
      tag.onerror=()=>{
        library=null;
        tag.remove();
        reject(new Error('Carillon samples unavailable'));
      };
      document.head.append(tag);
    });
    return library;
  }
  function connect() {
    if (!context) {
      const AudioEngine=window.AudioContext || window.webkitAudioContext;
      context=new AudioEngine({latencyHint:'interactive'});
      mixer=context.createDynamicsCompressor();
      mixer.threshold.value=-10;
      mixer.knee.value=6;
      mixer.ratio.value=12;
      mixer.attack.value=.003;
      mixer.release.value=.15;
      mixer.connect(context.destination);
    }
    if (context.state!=='running') return context.resume();
  }
  function release(voice) {
    voices.delete(voice);
    const now=context.currentTime;
    voice.gain.gain.setTargetAtTime(0,now,.008);
    voice.player.stop(now+.05);
  }
  function playSample(buffer) {
    // Independent voices allow chords and repeated strikes with overlapping tails.
    if (voices.size>=24) release(voices.values().next().value);
    const player=context.createBufferSource();
    player.buffer=buffer;
    const gain=context.createGain();
    gain.gain.value=.8;
    player.connect(gain).connect(mixer);
    const voice={player,gain};
    voices.add(voice);
    player.onended=()=>{
      voices.delete(voice);
      player.disconnect();
      gain.disconnect();
    };
    player.start();
  }

  async function ring(key) {
    if (page.hidden || document.hidden) return;
    const turn=generation, bell=bells.get(key);
    try {
      // Resume within the gesture, before waiting for a download or a decode.
      const [,samples]=await Promise.all([connect(),prepare()]);
      const [tail,mp3]=samples[key];
      if (!bell.buffer) {
        const bytes=Uint8Array.from(atob(mp3),c=>c.charCodeAt(0));
        bell.buffer=context.decodeAudioData(bytes.buffer);
        bell.decay=envelope(tail);
      }
      const buffer=await bell.buffer;
      if (turn!==generation || page.hidden || document.hidden) return;
      playSample(buffer);
      if (audio.paused) showScore=false;
      bell.live={time:performance.now()/1000,velocity:1,decay:bell.decay};
      draw();
    } catch (error) {
      bell.buffer=null;
      console.warn('Carillon',error);
    }
  }

  // Hit areas stay still as the contours expand. The four physical keyboard
  // rows follow the order of the bells in the drawing, from left to right.
  const keys='1234567qwertyasdfzxc';
  const order=[...bells.keys()];
  order.forEach((key,i)=>{
    const {node}=bells.get(key);
    const target=document.createElementNS('http://www.w3.org/2000/svg','rect');
    for (const [name,val] of Object.entries({x:-104,y:-3,width:208,height:203,fill:'transparent',stroke:'none'})) {
      target.setAttribute(name,val);
    }
    node.append(target);
    node.setAttribute('role','button');
    node.setAttribute('tabindex','0');
    node.setAttribute('aria-label',(english?'Bell ':'Klok ')+(i+1));
    node.setAttribute('aria-keyshortcuts',keys[i].toUpperCase());
    node.addEventListener('pointerdown',event=>{
      if (event.button!==0) return;
      ring(key);
    });
    node.addEventListener('click',event=>{
      // Assistive activation or a browser without pointer events.
      if (event.detail===0 || !window.PointerEvent) ring(key);
    });
    node.addEventListener('keydown',event=>{
      if (event.key!=='Enter' && event.key!==' ') return;
      event.preventDefault();
      if (!event.repeat) ring(key);
    });
  });
  // Some touch browsers allow audio only on release. Resume the queued first
  // attack without striking twice or losing the other fingers in a chord.
  instrument.addEventListener('pointerup',()=>{
    if (context && context.state!=='running') context.resume().catch(()=>{});
  });
  document.addEventListener('keydown',event=>{
    if (page.hidden || event.defaultPrevented || event.repeat || event.ctrlKey ||
        event.altKey || event.metaKey || event.isComposing || event.target.isContentEditable ||
        event.target.closest('input,textarea,select,dialog') || document.querySelector('dialog[open]')) return;
    const index=keys.indexOf(event.key.toLowerCase());
    if (index!==-1) ring(order[index]);
  });
  function hush() {
    generation++;
    cancelAnimationFrame(raf);
    for (const voice of voices) release(voice);
    for (const bell of bells.values()) bell.live=null;
  }
  function visibility() {
    if (page.hidden || document.hidden) return hush();
    prepare().catch(()=>{ /* The next gesture retries a failed load. */ });
    draw();
  }
  for (const event of ['playing','seeking','seeked','ended']) {
    audio.addEventListener(event,()=>{showScore=true;draw()});
  }
  audio.addEventListener('pause',draw);
  audio.addEventListener('timeupdate',()=>{if (reduce.matches) draw()});
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('hashchange',visibility);
  window.addEventListener('pagehide',hush);
  window.addEventListener('pageshow',visibility);
  reduce.addEventListener('change',draw);
  visibility();
})();
