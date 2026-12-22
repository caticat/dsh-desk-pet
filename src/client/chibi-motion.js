// 256px sprite pivots. Keep roots pinned while the tips lag behind.
export const accessoryCSS = `
@media (prefers-reduced-motion:no-preference){
  [data-chibi] .dsh-desk-pet__ahoge {
    transform-origin:46.5% 24%; animation:dsh-curl 3.6s ease-in-out infinite;
  }
  [data-pet-skin="ai-grok"] [data-chibi] .dsh-desk-pet__ahoge {
    transform-origin:46% 18%; animation-duration:3.1s;
  }
  [data-chibi] .dsh-desk-pet__tail{
    transform-origin:70% 86%; animation:dsh-tail 4.8s ease-in-out infinite;
  }
  [data-pet-skin="ai-gemini"] [data-chibi] .dsh-desk-pet__tail{
    --arc:5deg;animation-duration:3.9s;
  }
  [data-chibi] .dsh-desk-pet__ear-r{
    transform-origin:76% 42%;animation:dsh-pendant 3.2s ease-in-out infinite;
  }
  [data-pet-skin="ai-glm"] [data-chibi] .dsh-desk-pet__ear-r{
    transform-origin:50% 59%;animation-name:dsh-earrings;
  }
  [data-pet-pose="sleeping"] [data-chibi] :is(.dsh-desk-pet__tail,.dsh-desk-pet__ahoge,.dsh-desk-pet__ear-r) {--arc:1deg;--curl:3deg;--swing:2deg}
  @keyframes dsh-curl {
    0%,48%,100%{transform:none}
    19%{transform:rotate(var(--curl,10deg))}
    34%{transform:rotate(calc(-.6 * var(--curl,10deg)))}
    75%{transform:rotate(calc(-.85 * var(--curl,10deg)))}
  }
  @keyframes dsh-tail{
    0%,100%{transform:none}
    36%{transform:rotate(calc(-1 * var(--arc,3deg)))}
    72%{transform:rotate(calc(.65 * var(--arc,3deg)))}
  }
  @keyframes dsh-pendant{
    0%,65%,100%{transform:none}
    20%{transform:rotate(var(--swing,8deg))}
    44%{transform:rotate(calc(-.75 * var(--swing,8deg)))}
  }
  @keyframes dsh-earrings{
    0%,75%,100%{transform:none}
    26%{transform:skewX(var(--swing,8deg))}
    51%{transform:skewX(calc(-.65 * var(--swing,8deg)))}
  }
}
`
