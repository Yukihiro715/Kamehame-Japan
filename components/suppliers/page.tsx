'use client'
import { measureBusiness } from './business-events'
import { Reels } from './partner-reels'
import { ConsultationForm } from './consultation-form'
import { useState, useRef } from 'react'
import {
  ZoomIn, ExternalLink, Menu, Store, CalendarCheck, ChevronRight,
  X,
  Globe2,
  FileDown,
  MessagesSquare,
  Heart,
  Send,
  Bookmark,
  MessageCircle,
  MapPin,
  Plus,
  UsersRound,
  CalendarDays,
  Smartphone,
  Utensils,
  Languages,
  Camera,
} from 'lucide-react'
const nav = [
  ['about', '無料掲載'],
  ['matching', 'SNSマッチング'],
  ['flow', 'ご利用の流れ'],
  ['plans', '料金プラン'],
  ['questions', 'よくある質問'],
]
const listingFAQ = [
['無料掲載だけでも利用できますか？','はい。SNSマッチングの契約は任意です。施設情報を登録後、無料掲載を申請できます。'],
['外国語が話せなくても大丈夫ですか？','掲載準備や予約調整は日本語で進められます。当日の対応言語や通訳の必要性は事前に確認します。'],
['掲載にはどんな費用がかかりますか？','多言語の掲載ページと紹介記事の制作費は無料です。カメハメ経由の予約には20%の手数料がかかります。'],
['掲載前に何を準備しますか？','施設や体験の写真、料金、所要時間、受け入れ可能な日時・人数、集合場所をお知らせください。準備中の項目はご相談いただけます。'],
['どんなお店や体験でも掲載できますか？','体験施設や飲食店からご相談いただけます。提供内容や旅行者の受け入れ条件を確認し、審査のうえ掲載します。'],
['自社サイトで受けた予約にも手数料がかかりますか？','公式サイトや電話で直接受けた予約には、カメハメの予約手数料はかかりません。'],
  [
    '招待がなくても登録できますか？',
    'はい。Googleまたはメールアドレスで無料登録できます。施設情報を保存すると、ポータルへの無料掲載申請や募集案件の下書き・プレビューができます。クリエイターの募集はマッチング契約後に申請できます。',
  ],
]
const socialFAQ = [
  ['3か月の無料体験が終わると、自動で課金されますか？','いいえ。先着10社はSNSマッチングの月額料金が3か月無料です。無料期間が終わるとマッチングは自動で終了し、解約手続きは不要です。継続を希望する場合のみ、別途有料プランにお申し込みください。無料掲載は継続できます。食事・体験の提供費用とカメハメ経由の予約手数料は対象外です。'],
  [
    'どんなインフルエンサーが参加しますか？',
    '日本在住の外国人と、訪日予定の海外クリエイターが対象です。登録条件は少なくとも1つのSNSでフォロワー1,000人以上。投稿言語や過去のコンテンツを見て、施設側で招待する方を選べます。',
  ],
  [
    '食事や体験は、いつでも無料で提供する必要がありますか？',
    'いいえ。平日のランチだけ、午後の空き枠だけなど、受け入れ可能な日時・人数・メニューを決めて募集できます。同伴者の扱いも事前に設定します。',
  ],
  [
    'インフルエンサーに出演料を支払いますか？',
    '通常の募集では、食事・体験を無償で提供いただくため、金銭での報酬は原則不要です。著名な方の指定など、別料金が必要な場合は事前にお見積もりします。',
  ],
  [
    '応募数や予約数は保証されますか？',
    '応募数や投稿数、予約数の保証はありません。地域や時期、提供内容を踏まえ、募集する言語や受け入れ条件をご提案します。',
  ],
  [
    '投稿された写真や動画を自社の広告に使えますか？',
    '二次利用にはクリエイターの許諾が必要です。掲載先や期間、広告での利用など、ご希望の条件を募集前にお知らせください。',
  ],

]
function ServiceFlow({ social = false }: { social?: boolean }) {
  const steps = social ? [
    {Icon: Store, title: "施設", task: "招待条件を設定"},
    {Icon: UsersRound, title: "マッチング", task: "応募者を選ぶ"},
    {Icon: Smartphone, title: "クリエイター", task: "体験をSNS投稿"},
  ] : [
    {Icon: Store, title: "施設", task: "日本語で登録"},
    {Icon: Globe2, title: "カメハメ", task: "多言語で掲載"},
    {Icon: CalendarCheck, title: "訪日旅行者", task: "予約・決済"},
  ]
  return <ol className="serviceFlow" aria-label={social ? "SNSマッチングの仕組み" : "無料掲載から予約まで"}>
    {steps.map(({Icon,title,task},i)=><li key={title}>
      <span><Icon aria-hidden="true" /></span><b>{title}</b><small>{task}</small>
      {i<2 && <ChevronRight aria-hidden="true" />}
    </li>)}
  </ol>
}
function ServiceDiagram({ src, label, alt }: { src: string; label: string; alt: string }) {
  const modal = useRef<HTMLDialogElement>(null)
  const [zoom, setZoom] = useState(false)
  return (
    <figure className="serviceDiagram">
      <button type="button" className="diagramTrigger" aria-haspopup="dialog" onClick={() => {
        setZoom(false)
        modal.current?.showModal()
        measureBusiness(label === 'サービス全体図' ? 'business_overview_zoom' : 'business_flow_zoom')
      }}>
        <img src={src} width={2400} height={1200} loading="lazy" decoding="async" alt={alt} />
        <span>{label}を拡大する<ZoomIn aria-hidden="true" size={16} /></span>
      </button>
      <dialog className="diagramViewer" ref={modal} onClose={() => setZoom(false)} aria-label={label} onClick={e => {
        if (e.target === e.currentTarget) modal.current?.close()
      }}>
        <div className="diagramTools">
          <button type="button" onClick={() => setZoom(!zoom)}>{zoom ? '全体を表示' : 'さらに拡大'}</button>
          <button type="button" aria-label="閉じる" onClick={() => modal.current?.close()}><X size={26} /></button>
        </div>
        <div key={String(zoom)} className={zoom ? 'diagramPan enlarged' : 'diagramPan'} tabIndex={0}>
          <img src={src} width={2400} height={1200} loading="lazy" alt={alt} />
        </div>
      </dialog>
    </figure>
  )
}

function Logo() {
  return (
    <a className="bmark" href="#home">
      <svg className="bturtle" viewBox="0 0 36 36" aria-hidden="true"><polygon points="10,3.5 26,3.5 34,18 26,32.5 10,32.5 2,18" fill="none" stroke="currentColor" strokeWidth="1.6"/><text x="18" y="23.5" textAnchor="middle" fontFamily="serif" fontSize="15" fill="currentColor">亀</text></svg>
      <span>
        KAMEHAME<small>JAPAN</small>
      </span>
    </a>
  )
}
export default function Business() {
  const [menu, setMenu] = useState(false)
  const brochure = useRef<HTMLDialogElement>(null)
  const cta = (
    <a className="bb outline" href="#consult" onClick={()=>measureBusiness('business_consult_click')}><MessagesSquare size={20}/>無料で相談する</a>
  )
  const pdf = (
    <button type="button" className="bb" aria-haspopup="dialog" onClick={()=>{setMenu(false);brochure.current?.showModal();measureBusiness('business_brochure_open')}}>
      <FileDown size={20} />無料資料ダウンロード
    </button>
  )
  return (
    <div lang="ja" className="biz" id="home">
      <div className="btop">
        <div className="bwrap">
          <Logo />
          <div
            role="navigation"
            aria-label="ページ内メニュー"
            className={'bnav ' + (menu ? 'show' : '')}
          >

            {nav.map(([id, n]) => (
              <a key={id} onClick={() => setMenu(false)} href={'#' + id}>
                {n}
              </a>
            ))}
          </div>
          <a className="bb" href="#consult" onClick={()=>{setMenu(false);measureBusiness('business_consult_click')}}>無料で相談する</a>
          <button
            className="bmenu"
            aria-label={menu ? '閉じる' : 'メニュー'}
            aria-expanded={menu}
            onClick={() => setMenu(!menu)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
      <dialog className="leadDialog" aria-labelledby="leadTitle" ref={brochure}>
        <div className="sp-page">
          <button className="leadClose" type="button" aria-label="閉じる" onClick={()=>brochure.current?.close()}><X/></button>
          <h2 id="leadTitle">無料資料ダウンロード</h2>
          <p>無料掲載とSNSマッチングのサービス資料を、メールでお届けします。</p>
          <ConsultationForm brochure />
        </div>
      </dialog>
      <main>
        <div className="bhero bwrap">
          <div className="bcopy">
            <div className="bintro">体験施設・飲食店向け インバウンド集客支援</div>
            <div className="heroServices"><a href="#about"><Globe2/>多言語サイトに無料掲載</a><a href="#matching"><Smartphone/>SNSマッチング</a></div>
            <h1>
              お店の魅力を、
              <br />
              <span>世界の旅人</span>へ。
            </h1>
            <p>
              KAMEHAME JAPANに無料で掲載し、<br/>海外からの予約を受付。<br/>旅行代理店やガイド、ホテルからも<br/>訪日客にお店を紹介できます。
            </p>
            <div className="bactions">
              {pdf}
              {cta}
            </div>
            
            
          </div>
          <div className="bvisual">
            <img
              className="bmainpic"
              src="/images/ramen-osaka-boiling.jpg"
              alt="大阪でラーメン作りを体験する参加者"
            />
            <div className="bsnap" aria-hidden="true">
              <div>
                <MapPin />
                Osaka, Japan
              </div>
              <img src="/images/ramen-osaka-toppings.jpg" alt="" />
              <div>
                <Heart fill="#ff493e" color="#ff493e" />
                <MessageCircle />
                <Send />
                <Bookmark />
              </div>
            </div>
            <svg
              className="bheart"
              viewBox="0 0 104 98"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M47 85C23 59 3 39 10 20C18 -2 40 14 48 44C63 2 94 5 92 28C91 46 59 75 40 89"
                stroke="white"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
        <div className="bband">
          <div className="bwrap">
            <div>
              <Languages/><span>多言語ページ・記事<b>掲載・制作費<span><strong>0</strong>円</span></b></span></div>
<div><Globe2/><span>当サイト経由のみ<b>予約手数料<span><strong>20</strong>%</span></b></span></div>
<div><Utensils/><span>食事・体験の提供で<b>出演料は原則<span><strong>0</strong>円</span></b></span></div></div></div>
<ServiceDiagram src="/images/suppliers/facility-services.webp" label="サービス全体図" alt="体験施設・飲食店は6言語の予約ポータルに無料掲載でき、希望する場合は海外クリエイターを招くSNSマッチングも利用できます。" />
<section className="bsection bwrap" id="about">
          <div className="bheading">
            <span className="serviceNumber" aria-hidden="true">01</span><small>無料掲載</small><h2>日本語で登録。<br className="bonly"/>海外からの予約を受付。</h2></div>
<div className="bgrid">
<img src="/images/suppliers/tea-yotsuya-guests.jpg" alt="東京で茶道を楽しむ訪日旅行者" loading="lazy"/>
<div><h3>旅行者が見つけて、<br/>そのまま予約できるページに</h3>
<p>写真や料金、体験内容を日本語でお知らせください。KAMEHAME JAPANが多言語の紹介ページと記事を無料で制作します。</p>
<div className="bline"><b>旅行代理店・観光ガイド・ホテルからもご紹介</b><p>検索やSNSに加え、国内外の旅行代理店が旅程を提案するときや、観光ガイドやホテルが滞在中の相談を受けたときにも、食事や体験を紹介できます。旅行者が専用リンクやQRコードから直接申し込むほか、ツアーに組み込む場合などは、パートナーが旅行者に代わって予約できます。</p></div>
<div className="bline"><b>平日のランチや午後の空き枠を活用</b><p>受け入れたい曜日・時間帯・人数を日本語でお知らせください。外国語での問い合わせ対応や予約調整、オンライン決済はカメハメが担当します。</p></div>

</div></div>
<figure className="portalPreview">
  <figcaption>旅行者向け予約サイトの表示イメージ</figcaption>
  <a href="/en/" target="_blank" rel="noreferrer">
    <img src="/images/suppliers/portal-devices-en.webp" width="1600" height="960" loading="lazy" alt="KAMEHAME JAPANの英語版トップページのパソコン・スマートフォン表示イメージ" style={{width:"100%",height:"auto",maxWidth:920,margin:"20px auto 0",borderRadius:14}}/>
    <span className="btext">旅行者向けの予約サイトを見る <ExternalLink aria-hidden="true" size={16}/></span>
  </a>
</figure>
<ServiceFlow/>
<ServiceDiagram src="/images/suppliers/partner-reservations.webp" label="予約の流れ" alt="旅行代理店・ガイド・ホテルの紹介後、旅行者が直接申し込む方法と、ツアーなどでパートナーが代理予約する方法があります。カメハメが日程を調整し、決済と予約確定を案内します。" />
<div className="bactions">{pdf}{cta}</div></section>
<div className="snsPanel"><section className="bsection bwrap" id="matching"><div className="bheading"><span className="serviceNumber" aria-hidden="true">02</span><small>SNSマッチング</small><h2>体験した人の言葉で、<br className="bonly"/>海外に広げる。</h2><div className="offerBanner"><span>先着10社限定</span><p>月額料金<b>3ヶ月無料</b></p><em>（自動課金なし）</em></div></div>
<div className="bgrid">
            <figure className="creatorScene">
              <img className="scenePhoto" src="/images/kendotour-laugh.jpg" alt="剣道体験で竹刀を交えながら笑顔を見せる参加者" loading="lazy" />
              <div className="sceneStory" aria-hidden="true">
                <img src="/images/kendotour-guests.jpg" alt="" loading="lazy" />
                <span>My first<br/>kendo lesson</span>
                <div><Heart/><MessageCircle/><Send/><Bookmark/></div>
              </div>
              <figcaption>投稿イメージ</figcaption>
            </figure>
            <div>
              <h3>
                外国人クリエイターと
                <br />
                お店をマッチング
              </h3>
              <p>
                日本に住む外国人や、これから日本を訪れるクリエイターを募集。応募者の投稿スタイルや言語を見て、届けたいお客様に合う方を選べます。
              </p>
              <div className="bline">
                <b>施設への直接予約</b>
                <p>
                  投稿から公式サイトや店舗のSNSへ。いつもの予約方法で受け付けられます。
                </p>
              </div>
              <div className="bline">
                <b>KAMEHAME JAPAN経由の予約</b>
                <p>
                  多言語の施設ページと紹介記事を無料で制作。旅行者は内容を確認して、そのまま予約・決済できます。
                </p>
              </div>
              
            </div>
          </div>
        <div className="channelIcons">
          <span>投稿先の例</span>
          <ul>{[['instagram','Instagram'],['tiktok','TikTok'],['youtube','YouTube'],['xiaohongshu','小紅書'],['facebook','Facebook'],['x','X'],['threads','Threads']].map(([id,label])=>
            <li key={id}><img src={'/brands/suppliers/'+id+'.svg'} alt={label} title={label} width="28" height="28" loading="lazy"/></li>
          )}</ul>
        </div>
        <ServiceFlow social/><div className="bactions"><a className="bb" href="#consult" onClick={()=>measureBusiness('business_consult_click')}><MessagesSquare size={20}/>SNSマッチングを相談する</a></div></section></div>
        <div className="bwash">
          <section className="bsection bwrap" id="examples">
            <div className="bheading">
              <small>EXAMPLES</small>
              <h2>旅行者からどう見える？</h2>
            </div>
            <h3 className="subService">無料掲載のページ例</h3>
            <p className="bref">写真や体験の流れ、料金、集合場所を英語で紹介。旅行者は内容を確認して、予約に進めます。</p>
            <div className="listingSamples">
              <a href="/en/tokyo/yotsuya-tea-ceremony/" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="/images/tea-yotsuya-guests.jpg" alt="茶道を楽しむ参加者"/><span>東京の茶道体験 <ExternalLink size={17}/></span></a>
              <a href="/en/osaka/dotonbori-ramen-class/" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="/images/ramen-noodle-machine.jpg" alt="製麺機でラーメン作り"/><span>大阪のラーメン作り <ExternalLink size={17}/></span></a>
            </div>
            <h3 className="subService">SNSの投稿例</h3>
            <p className="bref">写真はイメージです。タップすると海外クリエイターの参考投稿がInstagramで開きます。カメハメの提携案件ではありません。</p>
            <Reels />
          </section>
        </div>
        <section className="bsection bwrap" id="flow">
          <div className="bheading">
            <small>HOW IT WORKS</small>
            <h2>ご利用の流れ</h2>
          </div>
          <h3 className="subService">無料掲載から予約受付まで</h3>
          <div className="bsteps">
            <div><MessagesSquare/><h3>掲載を相談</h3><p>体験内容やお店について、日本語でお聞かせください。</p></div>
            <div><Camera/><h3>写真・料金を共有</h3><p>ご案内する登録フォームに、料金・写真・受け入れ条件を入力します。</p></div>
            <div><Globe2/><h3>多言語で公開</h3><p>審査と掲載条件の確認後、カメハメが紹介ページを制作し、公開します。</p></div>
            <div><CalendarCheck/><h3>予約を受け付ける</h3><p>予約希望が届いたら、対応できる日時をご回答ください。旅行者との連絡や決済はカメハメが担当します。</p></div>
          </div>
          <h3 className="subService">SNSマッチングから投稿まで</h3>
          <div className="bsteps">
            {[
              [
                CalendarDays,
                '招待する条件を決める',
                '提供するメニューや体験、受け入れ日時、人数、希望する投稿言語を登録し、ご契約後に掲載を申請します。',
              ],
              [
                UsersRound,
                '応募者から選ぶ',
                '応募者のSNSやフォロワー層を確認。招待したい方を選び、来店日を決めます。',
              ],
              [
                Camera,
                '来店・撮影',
                'お食事や体験を無料でご提供ください。撮影できる場所や見どころもお伝えください。',
              ],
              [
                Smartphone,
                'SNS投稿を確認',
                'クリエイターがPRであることを明示して投稿。公開された投稿をURLで確認します。',
              ],
            ].map(([Icon, t, d]: any) => (
              <div key={t}>
                <Icon />
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </section>
        <div className="bwash">
          <section className="bsection bwrap" id="plans">
            <div className="bheading">
              <small>PRICING</small>
              <h2>料金プラン</h2>
            </div>
            <div className="brates">
              <div>
                <div>
                  <b lang="en">SERVICE 01</b>
                  <h3>多言語ページ掲載・記事制作</h3>
                  <p>
                    カメハメ経由の予約手数料は20%。公式サイトや電話での直接予約にはかかりません。
                  </p>
                </div>
                <div>
                  掲載・制作費 <strong>0</strong> 円
                </div>
              </div>
              <div>
                <div>
                  <b lang="en">SERVICE 02</b>
                  <h3>インフルエンサーマッチング</h3><div className="offerBanner compact"><span>先着10社限定</span><p>月額料金<b>3ヶ月無料</b></p><em>（自動課金なし）</em></div>
                  <p>
                    無料体験は3か月で終了し、有料プランへの移行には別途お申し込みが必要です。無料掲載はそのまま続けられます。食事・体験の提供費用と予約手数料は無料の対象外です。著名人の指定は別途お見積もりします。
                  </p>
                </div>
                <div>
                  継続時の月額 <strong>55,000</strong> 円（税込）
                  <small>
                    12ヶ月契約の場合
                    <br />
                    6ヶ月契約は月額88,000円（税込）
                  </small>
                </div>
              </div>
              <div>
                <div>
                  <b lang="en">OPTION 01</b>
                  <h3>プロモーション動画制作</h3>
                  <p>動画制作だけのご依頼も、マッチングとの併用も可能です。</p>
                </div>
                <div>個別お見積もり</div>
              </div>
            </div>
            
            <div className="bactions">
              {pdf}
              {cta}
            </div>
          </section>
        </div>
        <section className="bsection bwrap" id="questions">
          <div className="bheading">
            <small>FAQ</small>
            <h2>よくある質問</h2>
          </div>
          {[listingFAQ,socialFAQ].map((faq,index)=><div key={index}><h3 className="subService">{index===0?'無料掲載について':'SNSマッチングについて'}</h3>{faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}</div>)}
        </section>
        <div className="bcontact">
          <h2>
            お店に合う集客方法を
            <br className="bonly" />
            一緒に考えませんか？
          </h2>
          <p>無料掲載だけでも、SNSの活用とあわせてもご相談いただけます。</p>
          <div className="bactions">
            {pdf}
            {cta}
          </div>
        </div>
      <div className="sp-page"><section className="kh-consult" id="consult"><div className="sp-wrap kh-consult-grid"><div className="kh-consult-intro"><h2>無料で相談する</h2><p>掲載やSNSマッチングについて、お気軽にご相談ください。担当者がメールでご連絡します。</p></div><ConsultationForm/></div></section></div></main>
      <footer className="bfoot bwrap">
        <Logo />
        <nav aria-label="フッター">
        <a href="https://admin.kamehame-japan.com/" target="_blank" rel="noopener noreferrer">施設ログイン <ExternalLink size={14}/></a>
        <a href="https://creators.kamehame-japan.com/" target="_blank" rel="noopener noreferrer">クリエイターの方へ <ExternalLink size={14}/></a>
        <a href="/ja/privacy/">
          プライバシーポリシー
        </a>
        </nav>
        <small>© 株式会社プロセント</small>
      </footer>

    </div>
  )
}
