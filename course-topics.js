/* Pages course links are relative to the built index.html. */
const courseTopics = (() => {
  const decks = {
    ME21: 'ME21制图', ME22: 'ME22投影', ME23: 'ME23几何体',
    ME24: 'ME24视图', ME25: 'ME25工程图'
  };
  const topic = {
    paper: ['图纸幅面与标题栏','ME21',76], lettering: ['制图字体','ME21',88],
    lines: ['图线与线型','ME21',93], dimensions: ['尺寸标注','ME21',100],
    scale: ['绘图比例','ME21',136],
    ortho: ['三视图与投影','ME22',34], point: ['点的位置与投影','ME22',37],
    line: ['直线的投影与位置','ME22',44], plane: ['平面的投影与位置','ME22',66],
    solids: ['基本几何体与回转体','ME22',98],
    sectionline: ['截交线','ME23',4], intersection: ['相贯线','ME23',18],
    combined: ['组合体叠加与切割','ME23',52], read: ['组合体读图与补线','ME23',79],
    base: ['基本视图','ME24',3], direction: ['向视图','ME24',7],
    partview: ['局部视图','ME24',9], oblique: ['斜视图','ME24',12],
    cut: ['剖视图','ME24',16], localCut: ['局部剖视图','ME24',39], obliqueCut: ['斜剖视图','ME24',50], profile: ['断面图','ME24',67],
    third: ['第一角与第三角画法','ME24',83], partdim: ['组合体尺寸','ME24',92],
    simplified: ['工程图简化画法','ME25',3], enlarged: ['局部放大图','ME25',16], thread: ['螺纹与螺纹紧固件','ME25',28], threadIntersection: ['相贯螺纹孔','ME25',34],
    manufacture: ['孔槽与加工结构','ME25',95], transition: ['过渡线画法','ME25',99], dimQuality: ['尺寸缺漏与重复','ME24',103]
  };
  function pick(q) {
    const p = q.path.split('/').pop();
    const has = re => re.test(p);
    switch (q.c) {
      case 0:
        if (has(/第三角|第一角/)) return ['third'];
        if (has(/向视图/)) return ['direction'];
        if (has(/斜视图/)) return ['oblique'];
        if (has(/局部视图/)) return ['partview'];
        if (has(/六视图|基本视图|后视图|右视图|仰视图/)) return ['base'];
        if (has(/相贯/)) return ['intersection','ortho'];
        if (has(/切割/)) return ['ortho','combined'];
        if (has(/组合|立体互换|完整表达|知二求一/)) return ['read','ortho'];
        return ['ortho'];
      case 3: return ['dimQuality','dimensions'];
      case 1:
        return has(/直径|半径|角度|倒角|线性尺寸|基准符号|斜度/) ? ['dimensions','partdim'] : ['partdim','dimensions'];
      case 2:
        if (has(/剖/)) return ['cut','read'];
        if (has(/相贯/)) return ['intersection','read'];
        return ['read','lines'];
      case 4: return [has(/斜剖/) ? 'obliqueCut' : has(/局部剖/) ? 'localCut' : 'cut'];
      case 5: return ['profile'];
      case 6:
        if (has(/线面|共面|面位置|平面/)) return ['plane'];
        if (has(/线段|直线|水平线|铅垂线/)) return ['line'];
        return ['point'];
      case 7:
        if (has(/螺纹孔相贯/)) return ['threadIntersection','intersection'];
        if (has(/螺纹|螺钉/)) return ['thread'];
        if (has(/孔更合理|孔结构|孔槽|凸凹|凸台|沉头座|法兰/)) return ['manufacture'];
        if (has(/过渡线与相贯线/)) return ['transition','intersection'];
        if (has(/过渡线/) && !has(/尺寸/)) return ['transition'];
        if (has(/尺寸|标注|倒角|斜度|单位|圆球|半球/)) return ['dimensions'];
        if (has(/标题栏|图框|A4/)) return ['paper'];
        if (has(/字体|斜体/)) return ['lettering'];
        if (has(/实线|点划线|轮廓线|中心线/)) return ['lines'];
        if (has(/局部放大/)) return ['enlarged'];
        if (has(/平面/)) return ['plane'];
        if (has(/水平线|铅垂线/)) return ['line'];
        if (has(/回转体|拉伸体|棱柱/)) return ['solids'];
        if (has(/界面几边形|截交/)) return ['sectionline'];
        if (has(/同一机件|比例/)) return ['scale'];
        return ['simplified'];
      default: return [];
    }
  }
  const get = q => pick(q).map(id => {
    const [label, deckId, page] = topic[id];
    const deck = decks[deckId];
    return {id, label, deck, deckId, page};
  });
  return {get, decks, topic};
})();
function renderCourseTags(question, locked) {
  const row = document.getElementById('course-row'), list = document.getElementById('course-tags');
  const originals = document.getElementById('course-originals');
  const files = document.getElementById('course-files');
  list.replaceChildren();
  files.replaceChildren();
  originals.open = false;
  row.hidden = true;
  if (!question || locked) return;
  const topics = courseTopics.get(question);
  const assets = typeof courseAssets === 'object' ? courseAssets : {};
  const shownDecks = new Set();
  for (const {id, label, deck, deckId, page} of topics) {
    const a = document.createElement('a');
    const asset = assets[deckId];
    if (!asset || !asset.pdf || asset.pages < page) continue;
    a.className = 'course-chip';
    a.dataset.topic = id;
    a.dataset.page = String(page);
    a.dataset.deck = deckId;
    a.href = asset.pdf + '#page=' + page;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label + ' ↗';
    a.title = deck + ' · PPT 第 ' + page + ' 页预览，在新标签页打开';
    a.setAttribute('aria-label', label + '，' + a.title);
    // The base quiz uses a global Enter shortcut to submit an answer.
    a.addEventListener('keydown', e => { if (e.key === 'Enter') e.stopPropagation(); });
    list.append(a);
    if (!shownDecks.has(deckId)) {
      for (const [url, suffix] of [[asset.pdf, '.pdf'], [asset.pptx, '.pptx']]) {
        if (!url) continue;
        const file = document.createElement('a');
        file.href = url;
        file.download = deck + suffix;
        file.textContent = deck + suffix;
        files.append(file);
      }
      shownDecks.add(deckId);
    }
  }
  row.hidden = !list.childElementCount;
}

document.getElementById('course-row').addEventListener('keydown', e => { if (e.key === 'Enter') e.stopPropagation(); });
