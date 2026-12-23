import { ExternalLink } from "lucide-react"

const posts = [
  ["Df4VrPmSEd4", "thecrazydaisy", "京都の茶道体験", "cat-tea.jpg"],
  ["DVxin4uE3HK", "shannon_savvytourist", "浅草で寿司作り", "cat-sushi.jpg"],
  ["Db8F5ajz0v6", "thetaemarie", "東京で相撲体験", "cat-sumo.jpg"],
  ["DV5SblbkzjU", "shannon_savvytourist", "渋谷でラーメン作り", "ramen-fresh-noodles.jpg"],
]
export function Reels() {
  return <div className="socialSamples">{posts.map(([id,name,title,image])=>
    <a key={id} href={'https://www.instagram.com/reel/'+id+'/'} target="_blank" rel="noopener noreferrer">
      <img src={'/images/'+image} alt="" loading="lazy"/>
      <span>{title} <ExternalLink size={15}/></span><small>@{name}</small>
    </a>
  )}</div>
}
