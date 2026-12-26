// Qibla: great-circle bearing from the user to the Kaaba, plus a live compass on phones.
(() => {
  const KAABA = { lat: 21.4225, lon: 39.8262 };
  const rad = (d) => d * Math.PI / 180;
  const $ = (id) => document.getElementById(id);
  let bearing = null, heading = null, problem = '';

  const qibla = (lat, lon) => {
    const d = rad(KAABA.lon - lon);
    const y = Math.sin(d) * Math.cos(rad(KAABA.lat));
    const x = Math.cos(rad(lat)) * Math.sin(rad(KAABA.lat)) - Math.sin(rad(lat)) * Math.cos(rad(KAABA.lat)) * Math.cos(d);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  };

  function show() {
    let text = '', aligned = false;
    if (problem === 'wait') text = App.t('Finding your location…', 'Hinahanap ang lokasyon mo…');
    else if (problem) text = App.t('Could not get your location. Allow location access, and open the page over HTTPS or localhost.', 'Hindi makuha ang lokasyon. Payagan ang location, at buksan ang pahina sa HTTPS o localhost.');
    else if (bearing !== null) {
      const deg = Math.round(bearing);
      text = App.t(`Qibla is ${deg}° from north (clockwise).`, `Ang Qibla ay ${deg}° mula sa hilaga (pakanan).`);
      if (heading !== null) {
        const turn = ((bearing - heading + 540) % 360) - 180;
        aligned = Math.abs(turn) <= 5;
        text = aligned ? App.t('You are facing the Qibla.', 'Nakaharap ka na sa Qibla.')
          : turn > 0 ? App.t('Turn right', 'Lumiko pakanan') : App.t('Turn left', 'Lumiko pakaliwa');
        if (!aligned) text += ` ${Math.round(Math.abs(turn))}°`;
      }
    }
    $('result').textContent = text;
    $('compass').classList.toggle('aligned', aligned);
    $('needle').toggleAttribute('hidden', bearing === null);
    $('needle').setAttribute('transform', `rotate(${bearing || 0} 100 100)`);
    $('dial').setAttribute('transform', `rotate(${-(heading || 0)} 100 100)`);
  }

  function orient(e) {
    let h = null;
    if (typeof e.webkitCompassHeading === 'number') h = e.webkitCompassHeading; // iPhone
    else if (e.absolute && e.alpha !== null) h = 360 - e.alpha; // Android
    if (h === null) return;
    heading = (h + (screen.orientation?.angle || 0)) % 360;
    show();
  }

  $('find').onclick = async () => {
    // iPhone only allows the compass after a tap.
    try { await window.DeviceOrientationEvent?.requestPermission?.(); } catch {}
    addEventListener('deviceorientationabsolute', orient);
    addEventListener('deviceorientation', orient);
    if (!navigator.geolocation) { problem = 'error'; return show(); }
    problem = 'wait'; show();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { problem = ''; bearing = qibla(coords.latitude, coords.longitude); show(); },
      () => { problem = 'error'; show(); },
      { timeout: 15000 }
    );
  };

  App.onLang(show);
})();
