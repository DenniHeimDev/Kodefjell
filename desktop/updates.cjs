function createUpdateCheck(updater, win, dialog, version) {
  updater.autoDownload = false;
  updater.disableWebInstaller = true;
  updater.autoInstallOnAppQuit = true;
  updater.allowDowngrade = false;
  updater.allowPrerelease = false;
  updater.on('error', error => console.warn('Kodefjell update:', error.message));
  updater.on('download-progress', ({ percent }) => {
    if (!win.isDestroyed()) win.setProgressBar(percent / 100);
  });

  let pending, downloaded, requested;
  async function check(language) {
    const tr = (nn, nb) => language === 'nb' ? nb : nn;
    const ask = async (message, detail, buttons = ['OK']) => {
      if (win.isDestroyed()) return false;
      const { response } = await dialog.showMessageBox(win, {
        title: 'Kodefjell ' + version, message, detail, buttons,
        type: 'info', cancelId: buttons.length - 1
      });
      return response === 0;
    };
    try {
      if (!downloaded) {
        const result = await updater.checkForUpdates();
        if (!result?.isUpdateAvailable) {
          if (requested) await ask('Kodefjell ' + version, tr('Du har den nyaste versjonen.', 'Du har den nyeste versjonen.'));
          return;
        }
        const next = result.updateInfo.version;
        const accept = await ask('Kodefjell ' + next + ' er klar',
          tr('Vil du laste ned oppdateringa? Du kan halde fram med å øve medan ho blir lasta ned.',
             'Vil du laste ned oppdateringen? Du kan fortsette å øve mens den lastes ned.'),
          ['Last ned', tr('Seinare', 'Senere')]);
        if (!accept) return;
        requested = true;
        win.setProgressBar(2);
        await updater.downloadUpdate();
        downloaded = next;
        if (!win.isDestroyed()) win.setProgressBar(-1);
      }
      const restart = await ask('Kodefjell ' + downloaded + tr(' er lasta ned', ' er lastet ned'),
        tr('Du kan starte på nytt no eller oppdatere når du lukkar Kodefjell.',
           'Du kan starte på nytt nå eller oppdatere når du lukker Kodefjell.'),
        [tr('Start på nytt no', 'Start på nytt nå'), tr('Når eg lukkar', 'Når jeg lukker')]);
      if (restart) updater.quitAndInstall();
    } catch {
      if (!win.isDestroyed()) win.setProgressBar(-1);
      // A failed background check must never interrupt offline study.
      if (requested) await ask(tr('Klarte ikkje å oppdatere', 'Kunne ikke oppdatere'),
        tr('Sjekk nettilkoplinga og prøv igjen frå Min profil.', 'Sjekk nettet og prøv igjen fra Min profil.'));
    }
  }
  return (manual, language) => {
    // A manual click during startup should still get a reply from the same check.
    if (!pending) {
      requested = manual;
      pending = check(language).finally(() => { pending = null; });
    } else if (manual) {
      requested = true;
    }
    return pending;
  };
}

module.exports = { createUpdateCheck };
