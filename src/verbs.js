// Verb conjugation generator: builds Persian-form -> {fi, gloss} for common verbs
// (present formal + colloquial, past, imperfect, subjunctive, imperative, negatives).
// To add a verb, append one entry to VERBS. Forms are keyed WITHOUT ZWNJ (lookup strips it).
(function (root) {
  const PC = root.PersianCore || { subjunctivePrefix: () => 'be' }; // no global PersianCore outside the extension (e.g. under Node)
  // fa/fi pairs are [persian, finglish]. en = [base, 3rd-person, past, participle].
  // imp = [persian stem after ب/ن, positive imperative finglish, finglish stem for the negative].
  const VERBS = [
    { inf: 'khāstan', en: ['want', 'wants', 'wanted', 'wanted'], past: [['خواست', 'khāst']], formal: [['خواه', 'khāh']], coll: [['خوا', 'khā']], imp: ['خواه', 'bekhāh', 'khāh'] },
    { inf: 'raftan', en: ['go', 'goes', 'went', 'gone'], past: [['رفت', 'raft']], formal: [['رو', 'rav']], coll: [['ر', 'r']], imp: ['رو', 'boro', 'ro'] },
    { inf: 'āmadan', en: ['come', 'comes', 'came', 'come'], past: [['آمد', 'āmad'], ['اومد', 'ūmad']], formal: [], coll: [['ا', 'ā']] },
    { inf: 'goftan', en: ['say', 'says', 'said', 'said'], past: [['گفت', 'goft']], formal: [['گوی', 'gūy']], coll: [['گ', 'g']], imp: ['گو', 'bego', 'go'] },
    { inf: 'dīdan', en: ['see', 'sees', 'saw', 'seen'], past: [['دید', 'dīd']], formal: [['بین', 'bīn']], coll: [['بین', 'bīn']], imp: ['بین', 'bebīn', 'bīn'] },
    { inf: 'dādan', en: ['give', 'gives', 'gave', 'given'], past: [['داد', 'dād']], formal: [['ده', 'dah']], coll: [['د', 'd']], imp: ['ده', 'bedeh', 'deh'] },
    { inf: 'gereftan', en: ['take', 'takes', 'took', 'taken'], past: [['گرفت', 'gereft']], formal: [['گیر', 'gīr']], coll: [['گیر', 'gīr']], imp: ['گیر', 'begīr', 'gīr'] },
    { inf: 'shodan', enInf: 'become', en: ['become', 'becomes', 'became', 'become'], past: [['شد', 'shod']], formal: [['شو', 'shav']], coll: [['ش', 'sh']], imp: ['شو', 'besho', 'sho'] },
    { inf: 'khordan', enInf: 'eat/drink', en: ['eat', 'eats', 'ate', 'eaten'], past: [['خورد', 'khord']], formal: [['خور', 'khor']], coll: [['خور', 'khor']], imp: ['خور', 'bokhor', 'khor'] },
    { inf: 'kardan', enInf: 'do/make', en: ['do', 'does', 'did', 'done'], past: [['کرد', 'kard']], formal: [['کن', 'kon']], coll: [['کن', 'kon']], imp: ['کن', 'bokon', 'kon'] },
    { inf: 'dānestan', enInf: 'know', en: ['know', 'knows', 'knew', 'known'], past: [['دانست', 'dānest'], ['دونست', 'dūnest']], formal: [['دان', 'dān']], coll: [['دون', 'dūn']], imp: ['دان', 'bedān', 'dān'] },
    { inf: 'tavānestan', enInf: 'be able', en: ['can', 'can', 'could', 'been able'], negPres: "can't", negPast: "couldn't", past: [['توانست', 'tavānest'], ['تونست', 'tūnest']], formal: [['توان', 'tavān']], coll: [['تون', 'tūn']] },
    { inf: 'dāshtan', enInf: 'have', en: ['have', 'has', 'had', 'had'], past: [['داشت', 'dāsht']], formal: [], coll: [] },
    { inf: 'gozāshtan', enInf: 'put/let', en: ['put', 'puts', 'put', 'put'], past: [['گذاشت', 'gozāsht']], formal: [['گذار', 'gozār']], coll: [['ذار', 'zār']], imp: ['ذار', 'bezār', 'zār'] },
    { inf: 'fahmīdan', enInf: 'understand', en: ['understand', 'understands', 'understood', 'understood'], past: [['فهمید', 'fahmīd']], formal: [['فهم', 'fahm']], coll: [['فهم', 'fahm']], imp: ['فهم', 'befahm', 'fahm'] },
    { inf: 'neveshtan', enInf: 'write', en: ['write', 'writes', 'wrote', 'written'], past: [['نوشت', 'nevesht']], formal: [['نویس', 'nevīs']], coll: [['نویس', 'nevīs']], imp: ['نویس', 'benevīs', 'nevīs'] },
    { inf: 'khāndan', enInf: 'read/sing', en: ['read', 'reads', 'read', 'read'], past: [['خواند', 'khānd']], formal: [['خوان', 'khān']], coll: [['خون', 'khūn']], imp: ['خون', 'bekhūn', 'khūn'] },
    { inf: 'porsīdan', enInf: 'ask', en: ['ask', 'asks', 'asked', 'asked'], past: [['پرسید', 'porsīd']], formal: [['پرس', 'pors']], coll: [['پرس', 'pors']], imp: ['پرس', 'bepors', 'pors'] },
    { inf: 'zadan', enInf: 'hit/strike/play', en: ['hit', 'hits', 'hit', 'hit'], past: [['زد', 'zad']], formal: [['زن', 'zan']], coll: [['زن', 'zan']], imp: ['زن', 'bezan', 'zan'] },
    { inf: 'bordan', enInf: 'take away/carry', en: ['take away', 'takes away', 'took away', 'taken away'], past: [['برد', 'bord']], formal: [['بر', 'bar']], coll: [['بر', 'bar']], imp: ['بر', 'bebar', 'bar'] },
    { inf: 'āvardan', enInf: 'bring', en: ['bring', 'brings', 'brought', 'brought'], past: [['آورد', 'āvard']], formal: [['آور', 'āvar']], coll: [['آر', 'ār']], imp: ['یار', 'biyār', 'yār'] },
    { inf: 'māndan', enInf: 'stay', en: ['stay', 'stays', 'stayed', 'stayed'], past: [['ماند', 'mānd'], ['موند', 'mūnd']], formal: [['مان', 'mān']], coll: [['مون', 'mūn']], imp: ['مون', 'bemūn', 'mūn'] },
    { inf: 'shenākhtan', enInf: 'know (a person)', en: ['know', 'knows', 'knew', 'known'], past: [['شناخت', 'shenākht']], formal: [['شناس', 'shenās']], coll: [['شناس', 'shenās']] },
    { inf: 'īstādan', enInf: 'stand/stop', en: ['stand', 'stands', 'stood', 'stood'], past: [['ایستاد', 'īstād'], ['وایساد', 'vāysād']], formal: [['ایست', 'īst']], coll: [['وایس', 'vāys']], imp: ['وایس', 'bevāys', 'vāys'] },
    { inf: 'neshastan', enInf: 'sit', en: ['sit', 'sits', 'sat', 'sat'], past: [['نشست', 'neshast']], formal: [['نشین', 'neshīn']], coll: [['شین', 'shīn']], imp: ['شین', 'beshīn', 'shīn'] },
    { inf: 'khābīdan', enInf: 'sleep', en: ['sleep', 'sleeps', 'slept', 'slept'], past: [['خوابید', 'khābīd']], formal: [['خواب', 'khāb']], coll: [['خواب', 'khāb']], imp: ['خواب', 'bekhāb', 'khāb'] },
    { inf: 'sākhtan', enInf: 'make/build', en: ['build', 'builds', 'built', 'built'], past: [['ساخت', 'sākht']], formal: [['ساز', 'sāz']], coll: [['ساز', 'sāz']], imp: ['ساز', 'besāz', 'sāz'] },
    { inf: 'ferestādan', enInf: 'send', en: ['send', 'sends', 'sent', 'sent'], past: [['فرستاد', 'ferestād']], formal: [['فرست', 'ferest']], coll: [['فرست', 'ferest']], imp: ['فرست', 'beferest', 'ferest'] },
    { inf: 'pūshīdan', enInf: 'wear', en: ['wear', 'wears', 'wore', 'worn'], past: [['پوشید', 'pūshīd']], formal: [['پوش', 'pūsh']], coll: [['پوش', 'pūsh']], imp: ['پوش', 'bepūsh', 'pūsh'] },
    { inf: 'davīdan', enInf: 'run', en: ['run', 'runs', 'ran', 'run'], past: [['دوید', 'davīd']], formal: [['دو', 'dav']], coll: [] },
    { inf: 'oftādan', enInf: 'fall/happen', en: ['fall', 'falls', 'fell', 'fallen'], past: [['افتاد', 'oftād']], formal: [['افت', 'oft']], coll: [['افت', 'oft']], imp: ['یفت', 'biyoft', 'yoft'] },
    { inf: 'tarsīdan', enInf: 'be afraid', en: ['fear', 'fears', 'feared', 'feared'], past: [['ترسید', 'tarsīd']], formal: [['ترس', 'tars']], coll: [['ترس', 'tars']], imp: ['ترس', 'betars', 'tars'] },
    { inf: 'khandīdan', enInf: 'laugh', en: ['laugh', 'laughs', 'laughed', 'laughed'], past: [['خندید', 'khandīd']], formal: [['خند', 'khand']], coll: [['خند', 'khand']], imp: ['خند', 'bekhand', 'khand'] },
    { inf: 'keshīdan', enInf: 'pull/draw', en: ['pull', 'pulls', 'pulled', 'pulled'], past: [['کشید', 'keshīd']], formal: [['کش', 'kesh']], coll: [['کش', 'kesh']], imp: ['کش', 'bekesh', 'kesh'] },
    { inf: 'resīdan', enInf: 'arrive', en: ['arrive', 'arrives', 'arrived', 'arrived'], past: [['رسید', 'resīd']], formal: [['رس', 'ras']], coll: [['رس', 'res']], imp: ['رس', 'beres', 'res'] },
    { inf: 'shenīdan', enInf: 'hear', en: ['hear', 'hears', 'heard', 'heard'], past: [['شنید', 'shenīd']], formal: [['شنو', 'shenav']], coll: [['شنو', 'shenav']], imp: ['شنو', 'beshnav', 'shenav'] },
    { inf: 'kharīdan', enInf: 'buy', en: ['buy', 'buys', 'bought', 'bought'], past: [['خرید', 'kharīd']], formal: [['خر', 'khar']], coll: [['خر', 'khar']], imp: ['خر', 'bekhar', 'khar'] },
    { inf: 'forūkhtan', enInf: 'sell', en: ['sell', 'sells', 'sold', 'sold'], past: [['فروخت', 'forūkht']], formal: [['فروش', 'forūsh']], coll: [['فروش', 'forūsh']], imp: ['فروش', 'beforūsh', 'forūsh'] },
    { inf: 'bastan', enInf: 'close/tie', en: ['close', 'closes', 'closed', 'closed'], past: [['بست', 'bast']], formal: [['بند', 'band']], coll: [['بند', 'band']], imp: ['بند', 'beband', 'band'] },
    { inf: 'bakhshīdan', enInf: 'forgive', en: ['forgive', 'forgives', 'forgave', 'forgiven'], past: [['بخشید', 'bakhshīd']], formal: [['بخش', 'bakhsh']], coll: [['بخش', 'bakhsh']], imp: ['بخش', 'bebakhsh', 'bakhsh'] },
  ];

  // Endings: [persian, finglish, who, thirdPerson]. The 2sg/1pl/2pl endings
  // (ی/یم/ید) spell a long ī, as in persian-core (konī). E_PRES_COLL_V is the
  // exception: its ی is a glide after a vowel-final stem (mīkhāy).
  const E_PRES_FORMAL = [['م', 'am', 'I'], ['ی', 'ī', 'you'], ['د', 'ad', 'he/she', 1], ['یم', 'īm', 'we'], ['ید', 'īd', 'you (pl.)'], ['ند', 'and', 'they']];
  const E_PRES_COLL_C = [['م', 'am', 'I'], ['ی', 'ī', 'you'], ['ه', 'eh', 'he/she', 1], ['یم', 'īm', 'we'], ['ید', 'īd', 'you (pl.)'], ['ین', 'īn', 'you (pl.)'], ['ن', 'an', 'they']];
  const E_PRES_COLL_V = [['م', 'm', 'I'], ['ی', 'y', 'you'], ['د', 'd', 'he/she', 1], ['یم', 'ym', 'we'], ['ید', 'yd', 'you (pl.)'], ['ین', 'yn', 'you (pl.)'], ['ن', 'n', 'they']];
  const E_PAST = [['م', 'am', 'I'], ['ی', 'ī', 'you'], ['', '', 'he/she', 1], ['یم', 'īm', 'we'], ['ید', 'īd', 'you (pl.)'], ['ین', 'īn', 'you (pl.)'], ['ند', 'and', 'they'], ['ن', 'an', 'they']];

  // A stem that starts with آ or a short ا takes a ی after ن:
  // آمد -> نیامد (nayāmad), اومد -> نیومد (nayūmad), افتاد -> نیفتاد (nayoftād).
  const negated = (fa, fi) => {
    if (fa.startsWith('آ')) return ['نیا' + fa.slice(1), 'nay' + fi];
    if (fa.startsWith('ا') && fa[1] !== 'ی') return ['نی' + fa.slice(1), 'nay' + fi];
    return ['ن' + fa, 'na' + fi];
  };

  const map = new Map();
  const put = (fa, fi, gloss) => {
    if (!map.has(fa)) map.set(fa, { fi, gloss });
  };

  for (const v of VERBS) {
    const [base, third, past, pp] = v.en;
    const tag = ` (${v.inf}, to ${v.enInf || base})`;
    const negP = (isThird) => v.negPres || `${isThird ? "doesn't" : "don't"} ${base}`;
    const negPa = v.negPast || `didn't ${base}`;
    const presVerb = (isThird, neg) => (neg ? negP(isThird) : isThird ? third : base);

    // Present / subjunctive (formal and colloquial stems)
    const stems = [
      ...v.formal.map(([fa, fi]) => [fa, fi, E_PRES_FORMAL]),
      ...v.coll.map(([fa, fi]) => [fa, fi, /[aeiouāīū]$/.test(fi) ? E_PRES_COLL_V : E_PRES_COLL_C]),
    ];
    for (const [sfa, sfi, ends] of stems) {
      const bePrefix = PC.subjunctivePrefix(sfi); // 'be' or 'bo' (بکنم vs بخورم) - see persian-core
      for (const [efa, efi, who, isThird] of ends) {
        const fa = sfa + efa;
        // Spoken آمدن has the stem ا, which takes a ی: میام, بیام, نیام.
        const glide = sfa === 'ا';
        const fi = sfi + efi;
        put('می' + fa, (glide ? 'miy' : 'mī') + fi, `${who} ${presVerb(isThird, false)}${tag}`);
        put('نمی' + fa, (glide ? 'nemiy' : 'nemī') + fi, `${who} ${presVerb(isThird, true)}${tag}`);
        put((glide ? 'بی' : 'ب') + fa, (glide ? 'biy' : bePrefix) + fi, `(that) ${who} ${presVerb(false, false)}${tag}`);
        put((glide ? 'نی' : 'ن') + fa, (glide ? 'nay' : 'na') + fi, `(that) ${who} ${presVerb(false, true)}${tag}`);
      }
    }

    // Past, imperfect past, participle
    for (const [sfa, sfi] of v.past) {
      for (const [efa, efi, who] of E_PAST) {
        const fa = sfa + efa;
        const fi = sfi + efi;
        put(fa, fi, `${who} ${past}${tag}`);
        put(...negated(fa, fi), `${who} ${negPa}${tag}`);
        put('می' + fa, 'mī' + fi, `${who} used to ${base}${tag}`);
        put('نمی' + fa, 'nemī' + fi, `${who} didn't use to ${base}${tag}`);
        // Usual subtitle spelling: میومدم, not می‌اومدم
        if (sfa === 'اومد') {
          put('می' + fa.slice(1), 'miy' + fi, `${who} used to ${base}${tag}`);
          put('نمی' + fa.slice(1), 'nemiy' + fi, `${who} didn't use to ${base}${tag}`);
        }
      }
      put(sfa + 'ه', sfi + 'eh', `${pp}${tag}`);
      const [nfa, nfi] = negated(sfa, sfi);
      put(nfa + 'ه', nfi + 'eh', `not ${pp}${tag}`);
    }

    // Imperatives
    if (v.imp) {
      const [ifa, ifi, istem] = v.imp;
      put('ب' + ifa, ifi, `${base}!${tag}`);
      put('ن' + ifa, 'na' + istem, `don't ${base}!${tag}`);
    }
  }

  const api = {
    lookup: (word) => map.get(word.replace(/‌/g, '')) || null,
    size: map.size,
    VERBS,
  };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.PersianVerbs = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
