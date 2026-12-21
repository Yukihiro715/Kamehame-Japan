'use client'
import { Reels } from './partner-reels'
import { ConsultationForm } from './consultation-form'
import { useState } from 'react'
import {
  Menu, Store, CalendarCheck, ChevronRight,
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
const faq = [
['無料掲載だけでも利用できますか？','はい。SNSマッチングの契約は任意です。施設情報を登録後、無料掲載を申請できます。'],
['外国語が話せなくても大丈夫ですか？','掲載準備や予約調整は日本語で進められます。当日の対応言語や通訳の必要性は事前に確認します。'],
  [
    '招待がなくても登録できますか？',
    'はい。Googleまたはメールアドレスで無料登録できます。施設情報を保存すると、ポータルへの無料掲載申請や募集案件の下書き・プレビューができます。クリエイターの募集はマッチング契約後に申請できます。',
  ],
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
  [
    '自社サイトで受けた予約にも手数料がかかりますか？',
    '予約手数料20%の対象は、KAMEHAME JAPAN経由の予約です。施設の公式サイトや電話で直接受けた予約にはかかりません。',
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
  const start = (
    <a className="bb" href="https://creators.kamehame-japan.com/host?signup=1">
      無料で掲載を始める
    </a>
  )
  const cta = (
    <a className="bb outline" href="#consult"><MessagesSquare size={20}/>無料で相談する</a>
  )
  const pdf = (
    <a
      className="bb"
      href="/kamehame-business.pdf"
      download="KAMEHAME-JAPAN-施設向け資料.pdf"
    >
      <FileDown size={20} />
      無料資料ダウンロード
    </a>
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
            <a href="https://creators.kamehame-japan.com/host/">施設ログイン</a>
            {nav.map(([id, n]) => (
              <a key={id} onClick={() => setMenu(false)} href={'#' + id}>
                {n}
              </a>
            ))}
          </div>
          <a className="bb" href="#consult" onClick={()=>setMenu(false)}>無料で相談する</a>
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
      <main>
        <div className="bhero bwrap">
          <div className="bcopy">
            <div className="bintro">
              <Globe2 size={20} />
              飲食店・体験施設向け インバウンド集客支援
            </div>
            <h1>
              お店の魅力を、
              <br />
              <span>世界の旅人</span>へ。
            </h1>
            <p>
              KAMEHAME JAPANに無料で掲載し、海外からの予約を受付。<br className="bdesktop" />外国人クリエイターとのSNSマッチングで、<br className="bdesktop" />旅の計画中のお客様にもお店の魅力を届けます。
            </p>
            <div className="bactions">
              {pdf}
              {cta}
            </div>
            
            <div className="bsocial">
              <span>投稿先の例</span>
              {[
                'instagram',
                'tiktok',
                'youtube',
                'xiaohongshu',
                'facebook',
                'x',
                'threads',
              ].map((s, i) => (
                <img
                  key={s}
                  src={'https://creators.kamehame-japan.com/social/' + s + '.svg'}
                  alt={
                    [
                      'Instagram',
                      'TikTok',
                      'YouTube',
                      '小紅書',
                      'Facebook',
                      'X',
                      'Threads',
                    ][i]
                  }
                />
              ))}
            </div>
          </div>
          <div className="bvisual">
            <img
              className="bmainpic"
              src="https://creators.kamehame-japan.com/ramen-osaka-boiling.jpg"
              alt="大阪でラーメン作りを体験する参加者"
            />
            <div className="bsnap" aria-hidden="true">
              <div>
                <MapPin />
                Kyoto, Japan
              </div>
              <img src="https://creators.kamehame-japan.com/cat-tea.jpg" alt="" />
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
<section className="bsection bwrap" id="about">
          <div className="bheading">
            <small>01　／　無料掲載</small><h2>日本語で登録。<br className="bonly"/>海外からの予約を受付。</h2></div>
<div className="bgrid">
<img src="/images/suppliers/tea-yotsuya-guests.jpg" alt="東京で茶道を楽しむ訪日旅行者" loading="lazy"/>
<div><h3>旅行者が見つけて、<br/>そのまま予約できるページに</h3>
<p>写真や料金、体験内容を日本語でお知らせください。KAMEHAME JAPANが多言語の紹介ページと記事を無料で制作します。</p>
<div className="bline"><b>検索から現地での紹介まで</b><p>Google検索やAIで旅行先を調べる人に向けて情報を整えます。ホテルや旅行会社、ガイドからの紹介にもつなげます。</p></div>
<div className="bline"><b>外国語の問い合わせ・予約調整をサポート</b><p>旅行者とのやりとりやオンライン決済はカメハメが担当。施設は受け入れ可能な日時を日本語で回答できます。</p></div>

<p>掲載例　<a className="btext" href="/en/tokyo/yotsuya-tea-ceremony/">東京の茶道</a>　<a className="btext" href="/en/osaka/dotonbori-ramen-class/">大阪のラーメン作り</a></p></div></div>
<figure className="portalPreview">
  <figcaption>旅行者向け予約サイトの表示イメージ</figcaption>
  <a href="/en/" target="_blank" rel="noreferrer">
    <span className="portalDevices">
      <span className="portalWide"><img src="/images/suppliers/portal-desktop.webp" width="1500" height="790" loading="lazy" alt="パソコンで見たKAMEHAME JAPANの英語版トップページ"/></span>
      <span className="portalPhone"><img src="/images/suppliers/portal-mobile.webp" width="780" height="1280" loading="lazy" alt="スマートフォンで見た英語版トップページ"/></span>
    </span>
    <span className="btext">旅行者向けの予約サイトを見る</span>
  </a>
</figure>
<ServiceFlow/><div className="bactions">{start}{cta}</div></section>
<section className="bsection bwrap" id="matching"><div className="bheading"><small>02　／　SNSマッチング</small><h2>体験した人の言葉で、<br className="bonly"/>海外に広げる。</h2></div>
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
        <ServiceFlow social/><div className="bactions"><a className="bb" href="#consult"><MessagesSquare size={20}/>SNSマッチングを相談する</a></div></section>
        <div className="bwash">
          <section className="bsection bwrap" id="examples">
            <div className="bheading">
              <small>EXAMPLES</small>
              <h2>どんな投稿になる？</h2>
            </div>
            <p className="bref">
              海外クリエイターによる日本の体験の紹介例です。KAMEHAME
              JAPANの提携案件ではありません。
            </p>
            <Reels ja={true} />
          </section>
        </div>
        <section className="bsection bwrap" id="flow">
          <div className="bheading">
            <small>HOW IT WORKS</small>
            <h2>募集から投稿までの流れ</h2>
          </div>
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
                  <b>基本サービス</b>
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
                  <b>追加サービス ①　ベータ版</b>
                  <h3>インフルエンサーマッチング</h3>
                  <p>
                    食事・体験の提供費用は施設負担です。著名人の指定は別途お見積もりします。
                  </p>
                </div>
                <div>
                  月額 <strong>55,000</strong> 円（税込）
                  <small>
                    12ヶ月契約の場合
                    <br />
                    6ヶ月契約は月額88,000円（税込）
                  </small>
                </div>
              </div>
              <div>
                <div>
                  <b>追加サービス ②</b>
                  <h3>プロモーション動画制作</h3>
                  <p>動画制作だけのご依頼も、マッチングとの併用も可能です。</p>
                </div>
                <div>個別お見積もり</div>
              </div>
            </div>
            <p className="bnotice">
              マッチングはベータ版です。料金・利用条件は目安です。ご希望を伺い、正式な内容を個別にご提案します。
            </p>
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
          {faq.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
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
      <div className="bfoot bwrap">
        <Logo />
        <a href="https://creators.kamehame-japan.com/host/">施設ログイン</a>
        <a href="https://creators.kamehame-japan.com/">クリエイターの方へ</a>
        <a href="https://www.kamehame-japan.com/en/privacy/">
          プライバシーポリシー
        </a>
        <small>© 株式会社プロセント</small>
      </div>

    </div>
  )
}
