import {releaseDesktop} from './desktop.js'
import { MomentDock } from './moment-dock.js'
import { services } from './runtime.js'
import { rectOf, lastAnchorTrace } from './anchor.js'
import {store,savedVoices} from './state.js'
import {voiceStatus,voiceUsers} from './voice-links.js'
import { loadSkins,skinState } from './skins.js'
import { sessionsBecameAvailable, SelectedSessionProbe, detachSessions } from './sessions.js'
import { PetLayer } from './overlay.js'
import { makeSettingsSection } from './settings.js'
import { makeTranslator } from './locale.js'
import { observeCompletions, startNotifyPoller } from './notifications.js'

export default {
  inject: ['slots'],
  apply(ctx) {
    var i18n = makeTranslator(ctx)
    var t = i18n.t
    services.language = i18n.language
    services.t = t

    // Every registration is an effect on this plugin's context, so
    // unloading the plugin removes the pet, its probe and the settings page
    // together. The fallback keeps the module usable where `ctx.effect` is
    // unavailable.
    function own(label, run) {
      if (typeof ctx.effect === 'function') {
        ctx.effect(run, label)
        return
      }
      run()
    }

    own('pet: desktop',()=>releaseDesktop)
    own('pet: update reminders',()=>{
      const check=()=>{if(store.get().settings.updateAlerts && !document.hidden && !skinState.busy && !skinState.refreshing) loadSkins('?refresh=1')}
      if(!window.setInterval)return
      const id=window.setInterval(check,6*3600000)
      return ()=>window.clearInterval(id)
    })

    // A small read-only handle for diagnosing placement from the page console.
    // It exposes measurements only, never page content, and is removed on
    // unload.
    own('pet: voice references',()=>{
      if(voiceUsers(store.get().settings.voices).length)voiceStatus().catch(()=>{})
      const refresh=event=>{
        if(event.key!=='dsh-desk-pet.settings'||store.get().unsaved)return
        try{
          const settings=store.get().settings
          const voices=savedVoices()
          if(JSON.stringify(voices)!==JSON.stringify(settings.voices))store.put({settings:{...settings,voices}})
        }catch{}
      }
      window.addEventListener?.('storage',refresh)
      return ()=>window.removeEventListener?.('storage',refresh)
    })

    own('pet: diagnostics', function () {
      var handle = {
        anchorTrace: function () {
          return lastAnchorTrace.slice()
        },
        anchor: function () {
          var snapshot = store.get()
          return snapshot.anchor ? Object.assign({}, snapshot.anchor) : null
        },
        position: function () {
          var node = services.petNode
          if (!node) return null
          var rect = rectOf(node)
          return rect ? { top: Math.round(rect.top), left: Math.round(rect.left), w: Math.round(rect.width), h: Math.round(rect.height) } : null
        },
        settings: function () {
          const visible = Object.assign({}, store.get().settings)
          delete visible.lines
          delete visible.contributor
          delete visible.favorites
          return JSON.parse(JSON.stringify(visible))
        },
      }
      try {
        window.__DSH_DESK_PET__ = handle
      } catch (error) {
        /* Diagnostics are optional. */
      }
      return function () {
        try {
          if (window.__DSH_DESK_PET__ === handle) delete window.__DSH_DESK_PET__
        } catch (error) {
          /* Ignore non-configurable globals. */
        }
      }
    })

    own('pet: overlay', function () {
      return ctx.slots.inject('shell.overlay', function () {
        return ctx.slots.register(
          { name: 'shell.overlay', id: 'pet', order: 120 },
          PetLayer
        )
      })
    })

    own('pet: session probe', function () {
      return ctx.slots.inject('conversation.composer.dock', function () {
        return ctx.slots.register(
          { name: 'conversation.composer.dock', id: 'pet.session-probe' },
          SelectedSessionProbe
        )
      })
    })

    own('pet: conversation photo',()=>ctx.slots.inject('conversation.input.dock',()=>{
      const dispose=ctx.slots.register({name:'conversation.input.dock',id:'pet.moment',order:20},MomentDock)
      services.momentDock=true
      return ()=>{services.momentDock=false;dispose?.()}
    }))

    var Settings = makeSettingsSection(t, i18n.subscribe)
    services.Panel = Settings
    own('pet: settings', function () {
      return ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          {
            name: 'settings.section',
            id: 'pet',
            order: 60,
            label: function () {
              return t('section.title')
            },
          },
          Settings
        )
      })
    })

    own('pet: notify', function () {
      return startNotifyPoller(t)
    })

    // Fetch the skin list once, so a downloaded skin is already known before
    // the settings panel is opened.
    try {
      loadSkins(store.get().settings.updateAlerts ? '?refresh=1' : '')
    } catch (error) {
      /* The built-in skins remain available. */
    }

    if (typeof ctx.inject === 'function') {
      ctx.inject(['sessions'], function (scope) {
        if (scope && scope.sessions) {
          services.sessions = scope.sessions
          sessionsBecameAvailable()
        }
        var stopObserving = observeCompletions(services.sessions)
        return function () {
          if (typeof stopObserving === 'function') stopObserving()
          services.sessions = null
          detachSessions()
        }
      })
      ctx.inject(['workspaces'], function (scope) {
        services.projects = scope?.workspaces
        return () => { services.projects = null }
      })
      ctx.inject(['uiWorkspace'], function (scope) {
        if (scope && scope.uiWorkspace) {
          services.workspace = scope.uiWorkspace
        }
        return function () {
          services.workspace = null
        }
      })
    }
  },
}
