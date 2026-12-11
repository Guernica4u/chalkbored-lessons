// Runs the copied player from this folder: the level comes from level.bin, and the online
// services the player calls (accounts, storage, settings, stats, ads) get quiet stand-ins,
// so nothing loads from another site. Scores and sign-in don't work here.
(function () {
  const GUID = document.querySelector('meta[name="fancade:guid"]').content;
  const never = () => new Promise(() => {});
  // any method not listed answers with a promise that never settles, like a service that's slow
  const quiet = (base) => new Proxy(base, { get: (t, k) => (k in t ? t[k] : () => never()) });
  try { localStorage.setItem('accepted-pp', '1'); } catch (e) {}   // no ads here, so no ads notice
  window.PokiSDK = quiet({ init: () => Promise.resolve(), commercialBreak: () => Promise.resolve(), rewardedBreak: () => Promise.resolve(false) });
  const ref = (path) => quiet({
    getDownloadURL: () => (path === 'games/' + GUID ? Promise.resolve('level.bin') : Promise.reject(new Error('offline'))),
  });
  const app = quiet({ delete: () => Promise.resolve() });
  window.firebase = quiet({
    apps: [],
    initializeApp: () => app,
    storage: () => quiet({ ref }),
    auth: () => quiet({ currentUser: null, onAuthStateChanged() {}, signInAnonymously: never }),
    analytics: () => quiet({ logEvent() {} }),
    remoteConfig: () => quiet({ fetchAndActivate: never, getNumber: () => 0, getString: () => '' }),
  });
})();
