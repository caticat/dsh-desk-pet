import {accessoryCSS} from './chibi-motion.js'
export var CSS = [
  '[data-pet-contact="true"]::before{content:"";position:absolute;pointer-events:none;left:12%;width:76%;height:7%;top:var(--pet-edge);transform:translateY(-40%);background:radial-gradient(ellipse,rgba(36,31,63,.17),rgba(36,31,63,.08) 48%,transparent 72%)}',
  '[data-pet-physics="false"][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box{animation:none!important}',
  '@media (prefers-reduced-motion:no-preference){',
  '[data-flight-preview="rising"]{animation:dsh-rise 1.2s ease-in-out infinite}',
  '[data-flight-preview="falling"]{animation:dsh-fall 1.2s ease-in-out infinite}',
  '[data-flight-preview="landing"]{transform-origin:50% 90%;animation:dsh-touch 1.4s ease-out infinite}',
  '[data-flight-preview][data-pet-paused="true"]{animation-play-state:paused}',
  '@keyframes dsh-rise{55%{transform:translateY(-7%) rotate(8deg) scale(.97,1.04)}}',
  '@keyframes dsh-fall{55%{transform:translateY(7%) rotate(-6deg) scale(.95,1.07)}}',
  '@keyframes dsh-touch{12%{transform:scale(1.08,.88)}23%{transform:scale(.98,1.03)}38%{transform:none}}',
  '}',
  '[data-pet] [data-sampled]{animation-play-state:paused!important}',
  '[data-pet-paused="true"] *{animation-play-state:paused!important}',
  '[data-pet-animated="false"] *{animation:none!important;transition:none!important}',
  '@keyframes dsh-strip{from{transform:translateX(0)}to{transform:translateX(-100%)}}',
  '@media (prefers-reduced-motion: reduce){.dsh-desk-pet__strip img{animation:none!important}}',
  '@media (prefers-reduced-motion: no-preference){[data-pet-animated="true"] .dsh-desk-pet__float{transition:rotate .24s ease-out}[data-pet-attentive="true"] .dsh-desk-pet__float{rotate:calc(var(--pet-lean,0deg) * var(--pet-sway,1))}}',
  '.dsh-desk-pet__float{animation:dsh-desk-pet-float 4.6s ease-in-out infinite}',
  '@media (prefers-reduced-motion:no-preference){[data-pet-skin-kind="slime"][data-pet-pose="petted"] .dsh-desk-pet__blob{animation:dsh-jelly-jump .65s ease-out 2}}',
  '@keyframes dsh-jelly-jump{0%,100%{transform:translateY(0)}14%{transform:scale(1.12,.86)}40%{transform:translateY(-13%) scale(.94,1.06)}74%{transform:scale(1.08,.9)}}',
  '@keyframes dsh-desk-pet-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}',
  '.dsh-desk-pet__blob{transform-origin:50% 88%;animation:dsh-desk-pet-breathe 3.8s ease-in-out infinite}',
  '@keyframes dsh-desk-pet-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.045,0.955)}}',
  '.dsh-desk-pet__face{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-blink 6.2s ease-in-out infinite}',
  '@keyframes dsh-desk-pet-blink{0%,92%,100%{transform:scaleY(1)}95%,97%{transform:scaleY(0.08)}}',
  '.dsh-desk-pet__shadow{transform-origin:50% 50%;transform-box:fill-box;animation:dsh-desk-pet-shadow 4.6s ease-in-out infinite}',
  '@keyframes dsh-desk-pet-shadow{0%,100%{opacity:.14;transform:scaleX(1)}50%{opacity:.09;transform:scaleX(.88)}}',
  '[data-pet="anxious"] .dsh-desk-pet__blob{animation-duration:1.4s}',
  '[data-pet="critical"] .dsh-desk-pet__blob{animation-duration:0.9s}',
  '.dsh-desk-pet__bubble{animation:dsh-desk-pet-bubble 2.2s ease-in-out infinite;transform-box:fill-box}',
  '@keyframes dsh-desk-pet-bubble{0%,100%{transform:translateY(0);opacity:.3}50%{transform:translateY(-3.5px);opacity:.75}}',
  '[data-pet-skin-kind="layers"] .dsh-desk-pet__float{animation:none}',
  '[data-pet-skin-kind="layers"] .dsh-desk-pet__sprite-box{transform-origin:50% 86%}',
  '[data-pet-skin-kind="layers"][data-pet-pose="idle-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-calm 3.4s ease-in-out infinite}',
  '@keyframes dsh-whale-calm{0%,100%{transform:translateY(0) scale(1,1) rotate(calc(0deg * var(--pet-sway,1)))}25%{transform:translateY(.5px) scale(1.03,0.97) rotate(calc(-1.6deg * var(--pet-sway,1)))}50%{transform:translateY(-2.5px) scale(.985,1.02) rotate(calc(1.6deg * var(--pet-sway,1)))}75%{transform:translateY(.5px) scale(1.025,0.975) rotate(calc(-.8deg * var(--pet-sway,1)))}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="idle-full"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 2.2s ease-in-out infinite}',
  '@keyframes dsh-whale-full{0%,100%{transform:translateY(0) scale(1,1) rotate(calc(0deg * var(--pet-sway,1)))}22%{transform:translateY(1px) scale(1.05,0.94) rotate(calc(-2.2deg * var(--pet-sway,1)))}48%{transform:translateY(-3.5px) scale(.97,1.04) rotate(calc(2.2deg * var(--pet-sway,1)))}74%{transform:translateY(.5px) scale(1.03,0.97) rotate(calc(-1deg * var(--pet-sway,1)))}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="idle-anxious"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.15s ease-in-out infinite}',
  '@keyframes dsh-whale-anxious{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.2px,.5px) scale(1.04,0.96)}50%{transform:translate(1.2px,-1px) scale(.98,1.03)}75%{transform:translate(-.9px,.5px) scale(1.03,0.97)}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="idle-critical"] .dsh-desk-pet__sprite-box{animation:dsh-whale-critical 1.5s ease-in-out infinite}',
  '@keyframes dsh-whale-critical{0%,100%{transform:translateY(0) rotate(0deg) scale(1,1)}25%{transform:translateY(-1px) rotate(-4.5deg) scale(1.04,0.96)}50%{transform:translateY(1px) rotate(0deg) scale(1.05,0.95)}75%{transform:translateY(-1px) rotate(4.5deg) scale(1.04,0.96)}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="thinking"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 2.8s ease-in-out infinite}',
  '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="anxious"] .dsh-desk-pet__sprite-box{animation-duration:1.8s}',
  '[data-pet-skin-kind="layers"][data-pet-pose="thinking"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:1.3s}',
  '@keyframes dsh-whale-think{0%,100%{transform:translateY(0) rotate(calc(0deg * var(--pet-sway,1))) scale(1,1)}35%{transform:translateY(-2px) rotate(calc(-3deg * var(--pet-sway,1))) scale(.99,1.015)}70%{transform:translateY(.5px) rotate(calc(2deg * var(--pet-sway,1))) scale(1.02,0.98)}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-wait 2.0s ease-in-out infinite}',
  '@keyframes dsh-whale-wait{0%,100%{transform:translateY(0) scale(1,1)}30%{transform:translateY(-3.5px) scale(.975,1.03)}55%{transform:translateY(.8px) scale(1.035,0.965)}80%{transform:translateY(-1.5px) scale(.99,1.015)}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work 0.72s ease-in-out infinite}',
  '[data-pet-skin-kind="layers"][data-pet-pose="working-calm"][data-pet="full"] .dsh-desk-pet__sprite-box{animation-duration:0.54s}',
  '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work-hot 0.42s ease-in-out infinite}',
  '[data-pet-skin-kind="layers"][data-pet-pose="working-stressed"][data-pet="critical"] .dsh-desk-pet__sprite-box{animation-duration:0.28s}',
  '@keyframes dsh-whale-work{0%,100%{transform:translateY(0) scale(1,1)}45%{transform:translateY(-2.5px) scale(.98,1.03)}75%{transform:translateY(1px) scale(1.03,0.97)}}',
  '@keyframes dsh-whale-work-hot{0%,100%{transform:translate(0,0) scale(1,1)}25%{transform:translate(-1.4px,-2px) scale(.98,1.03)}55%{transform:translate(1.4px,1px) scale(1.04,0.96)}80%{transform:translate(-1px,-1px) scale(1.01,0.99)}}',
  '[data-pet-skin-kind="layers"][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box{transform-origin:50% 10%;animation:dsh-whale-dangle 0.48s ease-in-out infinite}',
  '@keyframes dsh-whale-dangle{0%,100%{transform:rotate(-2.5deg)}50%{transform:rotate(2.5deg)}}',
  '.dsh-desk-pet__fx-spark{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-spark 1.3s ease-in-out infinite}',
  '[data-pet="full"] .dsh-desk-pet__fx-spark{animation-duration:0.95s}',
  '[data-pet="critical"] .dsh-desk-pet__fx-spark{animation-duration:0.55s}',
  '@keyframes dsh-fx-spark{0%,100%{opacity:.25;transform:scale(.75)}50%{opacity:1;transform:scale(1.15)}}',
  '.dsh-desk-pet__fx-sweat{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-sweat 0.85s ease-in infinite}',
  '@keyframes dsh-fx-sweat{0%{opacity:0;transform:translateY(-3px)}25%{opacity:1}100%{opacity:0;transform:translateY(9px)}}',
  '.dsh-desk-pet__fx-steam{transform-box:fill-box;transform-origin:50% 50%;animation:dsh-fx-steam 0.9s ease-out infinite}',
  '@keyframes dsh-fx-steam{0%{opacity:0;transform:translateY(4px) scale(.7)}30%{opacity:.95}100%{opacity:0;transform:translateY(-10px) scale(1.15)}}',
  // Layered whale sub-part animations: ahoge bob, tail wag, natural eye blink,
  // and out-of-phase floating/twinkling surrounding sparkles.
  '.dsh-desk-pet__ahoge{transform-origin:42% 22%;animation:dsh-whale-ahoge 2.8s ease-in-out infinite}',
  '[data-pet-pose="working-calm"] .dsh-desk-pet__ahoge,[data-pet-pose="thinking"] .dsh-desk-pet__ahoge{animation-duration:1.5s}',
  '[data-pet-pose="working-stressed"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-anxious"] .dsh-desk-pet__ahoge,[data-pet-pose="idle-critical"] .dsh-desk-pet__ahoge{animation-duration:1.05s}',
  '@keyframes dsh-whale-ahoge{0%,100%{transform:rotate(0deg)}35%{transform:rotate(-6deg)}70%{transform:rotate(5deg)}}',
  '.dsh-desk-pet__blink{opacity:0;animation:dsh-whale-blink 4.6s step-end infinite}',
  '[data-pet-pose="working-calm"] .dsh-desk-pet__blink,[data-pet-pose="thinking"] .dsh-desk-pet__blink,[data-pet-pose="waiting"] .dsh-desk-pet__blink{animation-duration:3.8s}',
  '@keyframes dsh-whale-blink{0%,96%,100%{opacity:0}93%{opacity:1}}',
  '.dsh-desk-pet__fx-r{transform-origin:86% 38%;animation:dsh-whale-fx-r 2.6s ease-in-out -1.1s infinite}',
  '@keyframes dsh-whale-fx-r{0%,100%{transform:translateY(0) scale(1);opacity:.74}50%{transform:translateY(-2.5px) scale(1.06);opacity:1}}',
  '[data-pet-pose="sleeping"] .dsh-desk-pet__sprite-box{animation:dsh-nap 4.8s ease-in-out infinite}',
  '[data-pet-pose="sleeping"] .dsh-desk-pet__blink{animation:none;opacity:1}',
  '[data-pet-pose="petted"] [data-standing] .dsh-desk-pet__blink{animation:none;opacity:1}',
  '@keyframes dsh-nap{50%{transform:rotate(3deg) scale(1.015,.96)}}',
  '[data-pet-pose="reading"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think 3.6s ease-in-out infinite}',
  '[data-pet-pose="compacting"] .dsh-desk-pet__sprite-box{animation:dsh-whale-full 1.9s ease-in-out infinite}',
  '[data-pet-pose="executing"] .dsh-desk-pet__sprite-box{animation:dsh-whale-work .85s ease-in-out infinite}',
  '[data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box{animation:dsh-nod 1.2s ease-in-out}',
  '[data-pet-pose="petted"] .dsh-desk-pet__sprite-box{animation:dsh-whale-think .75s ease-in-out 2}',
  '[data-pet-pose="error"] .dsh-desk-pet__sprite-box{animation:dsh-whale-anxious 1.4s ease-in-out 2}',
  '@keyframes dsh-nod{35%{transform:translateY(-4%) rotate(-3deg)}65%{transform:scale(1.03,.96)}}',
  '@media (prefers-reduced-motion: reduce){.dsh-desk-pet__float,.dsh-desk-pet__blob,.dsh-desk-pet__face,.dsh-desk-pet__bubble,.dsh-desk-pet__shadow,.dsh-desk-pet__sprite-box,.dsh-desk-pet__fx-spark,.dsh-desk-pet__fx-sweat,.dsh-desk-pet__fx-steam,.dsh-desk-pet__ahoge,.dsh-desk-pet__blink,.dsh-desk-pet__fx-r{animation:none!important}}',
  `
  @media (prefers-reduced-motion:no-preference){
    [data-pet-animated="true"] .dsh-desk-pet__accent{animation:dsh-accent 1.35s ease-in-out infinite}
    @keyframes dsh-accent{0%,100%{transform:translateY(0);opacity:.88}50%{transform:translateY(-2%);opacity:1}}
  }
  [data-pet-fx-enabled="false"] :is(.dsh-desk-pet__fx,.dsh-desk-pet__bubble,[data-confetti="true"],[data-decoration="true"]){display:none!important}
  @media (prefers-reduced-motion:no-preference){
    [data-pet-animated="true"][data-pet-pose="landing"] .dsh-desk-pet__blink{animation:dsh-land-blink .28s step-end both}
    @keyframes dsh-land-blink{0%{opacity:1}56%,100%{opacity:0}}
  }
  [data-pet-skin-kind="layers"]:not([data-pet-pose="grabbed"],[data-pet-pose="rising"],[data-pet-pose="falling"]) :is(.dsh-desk-pet__sprite-box,.dsh-desk-pet__float){transform-origin:50% var(--pet-seat,76%)}
  .dsh-desk-pet__heat-lines{display:none}
  @media (prefers-reduced-motion:no-preference){
    [data-pet-motion="gentle"][data-pet-animated="true"] {
      --rest:calc(4.6s / var(--pet-tempo,1));
    }
    [data-pet-motion="gentle"][data-pet-animated="true"] .dsh-desk-pet__float{animation-duration:var(--rest)}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-skin-kind="slime"] .dsh-desk-pet__blob{animation-duration:var(--rest)}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-skin-kind="slime"][data-pet-pose="petted"] .dsh-desk-pet__blob{animation:dsh-pat .85s ease-in-out}
    [data-pet-motion="gentle"] [data-confetti="true"] img{animation-iteration-count:1!important}
    [data-pet-motion="gentle"][data-pet="calm"]:not([data-pet-pose="grabbed"],[data-pet-pose="rising"],[data-pet-pose="falling"],[data-pet-pose="petted"],[data-pet-pose="celebrating"],[data-pet-pose="error"]) .dsh-desk-pet__fx:not([data-explicit]){display:none}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-steam{animation-duration:1.8s}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-steam rect{display:none}
    [data-pet-motion="gentle"] .dsh-desk-pet__heat-lines{display:block}
    [data-pet-motion="gentle"] .dsh-desk-pet__fx-spark{animation-duration:1.8s}
    [data-pet-motion="gentle"][data-pet-animated="true"]:is([data-pet-pose^="idle-"],[data-pet-pose="thinking"],[data-pet-pose="reading"],[data-pet-pose="compacting"]) .dsh-desk-pet__sprite-box{animation:dsh-rest var(--rest) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose^="working-"][data-pet] .dsh-desk-pet__sprite-box,
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="executing"] .dsh-desk-pet__sprite-box{animation:dsh-typing calc(1.3s / var(--pet-tempo,1)) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="working-stressed"][data-pet] .dsh-desk-pet__sprite-box{animation-duration:calc(.95s / var(--pet-tempo,1))}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box{animation:dsh-ask calc(4s / var(--pet-tempo,1)) ease-in-out infinite}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box{animation:dsh-yay .85s ease-in-out}
    [data-pet-motion="gentle"][data-pet-animated="true"][data-pet-pose="petted"] .dsh-desk-pet__sprite-box{animation:dsh-pat .85s ease-in-out}
    @keyframes dsh-rest{50%{transform:scale(1.004,.992) rotate(calc(.65deg * var(--pet-sway,1)))}}
    @keyframes dsh-typing{40%{transform:translateY(1px) scale(1.006,.988) rotate(-.45deg)}}
    @keyframes dsh-ask{70%,100%{transform:none}84%,90%{transform:translateY(-2px) rotate(calc(2deg * var(--pet-sway,1)))}}
    @keyframes dsh-yay{15%{transform:scale(1.024,.96)}42%{transform:translateY(-7px) rotate(-2deg)}74%{transform:scale(1.015,.975)}}
    @keyframes dsh-pat{22%{transform:scale(1.025,.95) rotate(1.5deg)}57%{transform:translateY(-2px) rotate(-2deg)}80%{transform:rotate(.6deg)}}
  }
  `,
  `
  .dsh-companion-lap,.dsh-companion-hand{display:none!important}
  @media (prefers-reduced-motion:no-preference){
    /* Keep the contact point on the composer. Each beat includes a recovery and a pause. */
    [data-pet-animated="true"][data-pet-motion] [data-standing]{
      --beat:calc(8s / var(--pet-tempo,1));
      --lean:calc(3deg * var(--pet-sway,1));
      --keys:calc(2.8s / var(--pet-tempo,1));
    }
    [data-pet-animated="true"][data-pet-motion="lively"] [data-standing]{
      --beat:calc(6.8s / var(--pet-tempo,1));
      --lean:calc(4.5deg * var(--pet-sway,1));
    }
    /* Keep the same blink phase through reading, thinking and typing. */
    [data-pet-animated="true"][data-pet-motion] [data-seated] .dsh-desk-pet__blink{
      animation:dsh-glance var(--beat) step-end infinite;
    }
    @keyframes dsh-glance{0%,17%,61%,66%,100%{opacity:0}15%,59%,64%{opacity:1}}
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="working-stressed"] [data-standing]{
      --keys:calc(1.75s / var(--pet-tempo,1));
    }
    /* Seated poses share a contact line. A held character pivots from the grip instead. */
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="sleeping"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-breathe calc(5.4s / var(--pet-tempo,1)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-full"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-sigh var(--beat) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-anxious"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-fidget calc(.55 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="idle-critical"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-droop calc(.68 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="waiting"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-inquire calc(.86 * var(--beat)) ease-in-out infinite;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="error"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-droop 2.6s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="petted"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-nuzzle 1.45s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="celebrating"] .dsh-desk-pet__sprite-box[data-standing]{
      animation:dsh-cheer 1.25s ease-in-out;
    }
    [data-pet-animated="true"][data-pet-motion][data-pet-pose="grabbed"] .dsh-desk-pet__sprite-box[data-standing]{
      transform-origin:50% 9%;animation:dsh-suspend 1.55s ease-in-out infinite;
    }
    @keyframes dsh-suspend{25%{transform:rotate(3deg)}75%{transform:rotate(-3deg)}}
    @keyframes dsh-breathe{39%{transform:scale(1.004,1.018)}81%{transform:scaleY(.996)}}
    @keyframes dsh-sigh{22%{transform:scaleY(1.024)}43%,52%{transform:scale(1.01,.976)}81%{transform:scaleY(1.01)}}
    @keyframes dsh-fidget{
      15%,36%{transform:none}21%,31%{transform:rotate(-1.3deg) scaleY(.981)}
      26%{transform:rotate(1.1deg)}71%{transform:scaleY(1.014)}
    }
    @keyframes dsh-droop{27%,51%{transform:scale(1.012,.955) rotate(-1deg)}80%{transform:scaleY(1.008)}}
    @keyframes dsh-inquire{
      12%{transform:scaleY(.984)}21%,38%{transform:rotate(var(--lean)) scaleY(1.018)}
      53%{transform:none}76%{transform:scaleY(1.015)}
    }
    @keyframes dsh-nuzzle{
      19%{transform:scale(1.018,.957)}43%{transform:rotate(-3deg) scaleY(1.025)}
      67%{transform:rotate(2deg) scaleY(.98)}84%{transform:scaleY(1.01)}
    }
    @keyframes dsh-cheer{
      17%{transform:scale(1.016,.962)}39%,53%{transform:scaleY(1.028) rotate(-2deg)}
      73%{transform:scaleY(.988)}
    }
    /* Chibi packs animate hands, eyes and tools on one fixed seated body. */
    [data-pet-animated="true"][data-pet-motion][data-pet][data-pet-pose]:not([data-pet-pose="grabbed"]) .dsh-desk-pet__sprite-box[data-chibi]{
      animation:dsh-chibi-rest calc(5s / var(--pet-tempo,1)) ease-in-out infinite;
    }
    @keyframes dsh-chibi-rest{0%,100%{transform:none}50%{transform:rotate(calc(.55deg * var(--pet-sway,1)))}}
    [data-pet-animated="true"][data-pet-motion] [data-chibi] .dsh-desk-pet__blink{animation-duration:4.6s}
    /* Keep the keyboard fixed. The slight overlap hides subpixel seams at the waist. */
    [data-pet-animated="true"][data-pet-motion][data-pet][data-pet-pose] .dsh-desk-pet__sprite-box[data-seated]{
      animation:none;
    }
    @supports (clip-path:inset(0)){
      [data-pet-animated="true"] .dsh-companion-lap{
        display:block!important;clip-path:inset(60% 0 0);
      }
      [data-pet-animated="true"] .dsh-companion-upper{
        clip-path:inset(0 0 37%);transform-origin:50% 61%;
        mask-image:linear-gradient(black 60%,transparent 63%);
        animation:dsh-seated-breath var(--beat) ease-in-out infinite;
      }
      [data-temper="quiet"] .dsh-companion-upper{--head-turn:.38deg}
      [data-temper="playful"] .dsh-companion-upper{--head-turn:1.1deg}
    }
    @supports (mask-image:radial-gradient(black,transparent)){
      [data-pet-animated="true"] .dsh-companion-hand{display:block!important}
      .dsh-tap-left{animation:dsh-tap-left var(--keys) ease-out infinite}
      .dsh-tap-right{animation:dsh-tap-right var(--keys) ease-out infinite}
    }
    @keyframes dsh-tap-left{
      0%,10%,20%,30%,43%,54%,63%,73%,100%{transform:none}
      6%,25%,49%,69%{transform:translateY(1%)}
    }
    @keyframes dsh-tap-right{
      0%,10%,19%,30%,40%,54%,64%,73%,82%,100%{transform:none}
      15%,35%,60%,77%{transform:translateY(1%)}
    }
    @keyframes dsh-seated-breath{
      0%,46%,100%{transform:none}
      18%,24%{transform:translateY(-.48%) rotate(calc(-1 * var(--head-turn,.7deg) * var(--pet-sway,1)))}
      67%,75%{transform:translateY(-.52%) rotate(calc(var(--head-turn,.7deg) * var(--pet-sway,1)))}
    }
  }
  `,
  accessoryCSS,
].join('')
