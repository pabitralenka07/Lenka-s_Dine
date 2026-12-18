import * as THREE from 'three';
import { ZONES } from '../scene/furniture.js';

const STORAGE_KEY = 'lenkas_dine_bookings_v1';

export const PHOTO_VIEWS = [
  { name: 'Street Entrance', pos: [0, 1.65, 22], target: [0, 2.0, 8] },
  { name: 'Dining Hall & Bar', pos: [-9, 1.75, 4.5], target: [8, 1.5, 6] },
  { name: 'Sea Vista & Jali Screens', pos: [0, 1.7, 3.5], target: [0, 1.4, -20] },
  { name: 'Banquette Lounge', pos: [3, 1.65, 4], target: [-11, 1.4, 10] },
  { name: 'Ocean Terrace & Pool', pos: [-6, 1.65, -9.5], target: [2, 1.0, -24] },
  { name: 'Sunset Deck', pos: [-4, 1.65, -19.5], target: [0, 1.2, -45] },
];

export function initBookingUI({
  camera,
  renderer,
  tableRecords,
  interactiveMeshes,
  walkCtrl,
  lighting,
}) {
  const bookings = loadBookings();
  const slot = { date: 'Tue, 1 Dec', time: '18:30', guests: 3 };
  let selectedTable = null;
  let selectedSeat = 1;
  let selectedOccasion = 'None';
  let isFloorPlan = false;
  let audioCtx = null;
  let audioPlaying = false;

  // DOM refs
  const el = {
    hudSlotLabel: document.getElementById('hud-slot-label'),
    slotPopover: document.getElementById('slot-popover'),
    viewsPopover: document.getElementById('views-popover'),
    viewsList: document.getElementById('views-list'),
    entranceCue: document.getElementById('entrance-cue'),
    fpPanel: document.getElementById('floor-plan-panel'),
    fpLabel: document.getElementById('floor-plan-label'),
    fpSubSlot: document.getElementById('fp-sub-slot'),
    fpZones: document.getElementById('fp-zones'),
    fpMarkers: document.getElementById('fp-markers'),
    tooltip: document.getElementById('seat-tooltip'),
    ttZone: document.getElementById('tt-zone'),
    ttBadge: document.getElementById('tt-badge'),
    ttTable: document.getElementById('tt-table'),
    ttMeta: document.getElementById('tt-meta'),
    ttStatus: document.getElementById('tt-status'),
    seatBar: document.getElementById('seat-bar'),
    sbZone: document.getElementById('sb-zone'),
    sbTable: document.getElementById('sb-table'),
    sbSeat: document.getElementById('sb-seat'),
    sbSeats: document.getElementById('sb-seats'),
    sbSlot: document.getElementById('sb-slot'),
    sbWarn: document.getElementById('sb-warn'),
    sbDesc: document.getElementById('sb-desc'),
    sbPrice: document.getElementById('sb-price'),
    btnReserve: document.getElementById('btn-reserve-seat'),
    modal: document.getElementById('reservation-modal'),
    form: document.getElementById('reservation-form'),
    confirmed: document.getElementById('ticket-confirmed'),
    confirmSummary: document.getElementById('confirm-summary'),
    confirmCode: document.getElementById('confirm-code'),
  };

  function loadBookings() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch {
      return [];
    }
  }

  function saveBooking(record) {
    bookings.push(record);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  }

  function slotKey() {
    return `${slot.date}|${slot.time}`;
  }

  function isTableBooked(table) {
    const k = slotKey();
    if (table.bookedSlots.includes(k)) return true;
    return bookings.some(
      (b) => b.tableId === table.id && b.date === slot.date && b.time === slot.time
    );
  }

  function isTableTooSmall(table) {
    return slot.guests > table.seats;
  }

  function formatRupees(n) {
    return `₹${n.toLocaleString('en-IN')}`;
  }

  function updateFloorPlanRings() {
    tableRecords.forEach((t) => {
      if (!t.ringMesh) return;
      t.ringMesh.visible = isFloorPlan;
      if (!isFloorPlan) return;
      const booked = isTableBooked(t);
      const small = isTableTooSmall(t);
      t.ringMesh.material.color.setHex(booked ? 0xd6786b : small ? 0x6c655c : 0xe2b86d);
    });
  }

  function updateSlotLabels() {
    const guestTxt = `${slot.guests} ${slot.guests === 1 ? 'guest' : 'guests'}`;
    el.hudSlotLabel.textContent = `${slot.date} · ${slot.time} · ${guestTxt}`;
    el.fpSubSlot.textContent = `${slot.date} · ${slot.time} · ${guestTxt}`;
    renderFloorPlanList();
    updateFloorPlanRings();
    if (selectedTable) renderSeatBar();
  }

  function renderFloorPlanList() {
    el.fpZones.innerHTML = '';
    ZONES.forEach((zone) => {
      const zTables = tableRecords.filter((t) => t.zone === zone.id);
      const freeCount = zTables.filter((t) => !isTableBooked(t) && !isTableTooSmall(t)).length;
      const row = document.createElement('div');
      row.className = 'fp-zone-row';
      row.style.borderLeftColor = zone.color;
      row.innerHTML = `
        <div>
          <div class="fp-zone-name">${zone.name}</div>
          <div class="fp-zone-count ${freeCount === 0 ? 'is-full' : ''}">
            ${freeCount === 0 ? 'Fully booked' : `${freeCount} of ${zTables.length} free`}
          </div>
        </div>
        <div class="fp-zone-price">${formatRupees(zone.minSpend)}</div>
      `;
      row.addEventListener('click', () => {
        const firstFree = zTables.find((t) => !isTableBooked(t)) || zTables[0];
        if (firstFree) selectTableAndSeat(firstFree, 1);
      });
      el.fpZones.appendChild(row);
    });
  }

  // Create 3D zone markers in floor plan
  const zoneCenters = {
    cabana: new THREE.Vector3(10, 2.2, -22.5),
    'sunset-deck': new THREE.Vector3(-4, 1.5, -21),
    'ocean-terrace': new THREE.Vector3(0, 1.5, -10),
    'window-tables': new THREE.Vector3(0, 1.8, -5.4),
    'dining-room': new THREE.Vector3(0, 1.8, 0.8),
    banquette: new THREE.Vector3(-10.5, 1.8, 9.6),
    'bar-counter': new THREE.Vector3(10, 1.8, 7.0),
  };

  const markerEls = {};
  ZONES.forEach((z) => {
    const pill = document.createElement('div');
    pill.className = 'fp-marker-pill is-hidden';
    pill.innerHTML = `<span class="dot" style="background:${z.color}"></span><strong>${z.name.toUpperCase()}</strong> from ${formatRupees(z.minSpend)}`;
    el.fpMarkers.appendChild(pill);
    markerEls[z.id] = pill;
  });

  function updateFloorPlanMarkers() {
    Object.entries(markerEls).forEach(([zoneId, pill]) => {
      if (!isFloorPlan) {
        pill.classList.add('is-hidden');
        return;
      }
      const pos = zoneCenters[zoneId].clone().project(camera);
      if (pos.z > 1) {
        pill.classList.add('is-hidden');
        return;
      }
      pill.classList.remove('is-hidden');
      pill.style.left = `${(pos.x * 0.5 + 0.5) * window.innerWidth}px`;
      pill.style.top = `${(-pos.y * 0.5 + 0.5) * window.innerHeight}px`;
    });
  }

  function renderSeatBar() {
    if (!selectedTable) return;
    const booked = isTableBooked(selectedTable);
    const small = isTableTooSmall(selectedTable);

    el.sbZone.textContent = selectedTable.zoneInfo.name.toUpperCase();
    el.sbTable.textContent = selectedTable.isBar ? `Bar Stool ${selectedTable.id}` : `Table ${selectedTable.id}`;
    el.sbSeat.textContent = selectedTable.isBar ? '' : `· Seat ${selectedSeat}`;
    el.sbSeats.textContent = `${selectedTable.seats} ${selectedTable.seats === 1 ? 'seat' : 'seats'}`;
    el.sbSlot.textContent = `${slot.date} · ${slot.time}`;
    el.sbDesc.textContent = selectedTable.zoneInfo.desc;
    el.sbPrice.textContent = formatRupees(selectedTable.zoneInfo.minSpend);

    if (small) {
      el.sbWarn.textContent = `Seats ${selectedTable.seats} only`;
      el.sbWarn.classList.remove('is-hidden');
    } else if (booked) {
      el.sbWarn.textContent = 'Booked at this time';
      el.sbWarn.classList.remove('is-hidden');
    } else {
      el.sbWarn.classList.add('is-hidden');
    }

    if (booked || small) {
      el.btnReserve.disabled = true;
      el.btnReserve.textContent = 'Unavailable';
    } else {
      el.btnReserve.disabled = false;
      el.btnReserve.textContent = 'Reserve this seat →';
    }
    el.seatBar.classList.remove('is-hidden');
  }

  function selectTableAndSeat(table, seatNumber = 1) {
    isFloorPlan = false;
    el.fpPanel.classList.add('is-hidden');
    el.fpLabel.textContent = 'Floor plan';
    el.slotPopover.classList.add('is-hidden');
    el.viewsPopover.classList.add('is-hidden');
    updateFloorPlanRings();

    selectedTable = table;
    selectedSeat = Math.min(seatNumber, table.seats);
    const sv = table.seatViews.find((s) => s.seatNumber === selectedSeat) || table.seatViews[0];
    walkCtrl.moveTo(sv.eye, sv.target, 'seated');
    el.entranceCue.classList.add('is-hidden');
    renderSeatBar();
  }

  function standUp() {
    selectedTable = null;
    el.seatBar.classList.add('is-hidden');
    walkCtrl.standUp();
  }

  function toggleFloorPlan(forceState) {
    isFloorPlan = typeof forceState === 'boolean' ? forceState : !isFloorPlan;
    el.slotPopover.classList.add('is-hidden');
    el.viewsPopover.classList.add('is-hidden');
    if (isFloorPlan) {
      selectedTable = null;
      el.seatBar.classList.add('is-hidden');
      el.fpPanel.classList.remove('is-hidden');
      el.fpLabel.textContent = 'Back to walking';
      el.entranceCue.classList.add('is-hidden');
      renderFloorPlanList();
      updateFloorPlanRings();
      walkCtrl.enterFloorPlan();
    } else {
      el.fpPanel.classList.add('is-hidden');
      el.fpLabel.textContent = 'Floor plan';
      updateFloorPlanRings();
      walkCtrl.standUp();
    }
  }

  function openReservationModal() {
    if (!selectedTable) return;
    document.getElementById('res-stub-zone').textContent = selectedTable.zoneInfo.name;
    document.getElementById('res-stub-desc').textContent = selectedTable.zoneInfo.desc;
    document.getElementById('res-stub-table').textContent = String(selectedTable.id).padStart(2, '0');
    document.getElementById('res-stub-seat').textContent = String(selectedSeat).padStart(2, '0');
    document.getElementById('res-stub-seats').textContent = String(selectedTable.seats).padStart(2, '0');
    document.getElementById('res-stub-price').textContent = formatRupees(selectedTable.zoneInfo.minSpend);

    const resGuests = document.getElementById('res-guests');
    resGuests.innerHTML = '';
    for (let g = 1; g <= selectedTable.seats; g++) {
      const opt = document.createElement('option');
      opt.value = String(g);
      opt.textContent = `${g} ${g === 1 ? 'guest' : 'guests'}`;
      resGuests.appendChild(opt);
    }

    document.getElementById('res-date').value = slot.date;
    document.getElementById('res-time').value = slot.time;
    resGuests.value = String(Math.min(slot.guests, selectedTable.seats));

    el.form.classList.remove('is-hidden');
    el.confirmed.classList.add('is-hidden');
    document.getElementById('res-error').classList.add('is-hidden');
    el.modal.classList.remove('is-hidden');
  }

  function toIcsTimestamp(dateLabel, timeStr, addHours = 0) {
    const dayMatch = dateLabel.match(/(\d+)/);
    const day = dayMatch ? Number(dayMatch[1]) : 1;
    const [hh, mm] = timeStr.split(':').map(Number);
    const endHour = hh + addHours;
    return `202612${String(day).padStart(2, '0')}T${String(endHour).padStart(2, '0')}${String(mm).padStart(2, '0')}00`;
  }

  function downloadICS(booking) {
    const dtStart = toIcsTimestamp(booking.date, booking.time, 0);
    const dtEnd = toIcsTimestamp(booking.date, booking.time, 2);
    const ics = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Lenka\'s Dine//Table Booking//EN',
      'BEGIN:VEVENT',
      `UID:${booking.ref}@lenkasdine.example`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `SUMMARY:Table ${booking.tableId} at Lenka's Dine (${booking.zoneName})`,
      `DESCRIPTION:Ref ${booking.ref} · ${booking.guests} guests · Occasion: ${booking.occasion}`,
      "LOCATION:Lenka's Dine Beach Restaurant",
      'END:VEVENT',
      'END:VCALENDAR',
    ].join('\r\n');
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Lenkas-Dine-${booking.ref}.ics`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // Mood switcher
  document.querySelectorAll('.mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.mood-btn').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      lighting.setMood(btn.dataset.mood);
    });
  });

  // Top bar popovers & actions
  document.getElementById('btn-entrance').addEventListener('click', () => {
    isFloorPlan = false;
    selectedTable = null;
    el.fpPanel.classList.add('is-hidden');
    el.fpLabel.textContent = 'Floor plan';
    el.seatBar.classList.add('is-hidden');
    el.slotPopover.classList.add('is-hidden');
    el.viewsPopover.classList.add('is-hidden');
    updateFloorPlanRings();
    walkCtrl.moveTo(new THREE.Vector3(0, 1.65, 22), new THREE.Vector3(0, 2.0, 8), 'walk');
  });

  document.getElementById('btn-slot').addEventListener('click', () => {
    el.viewsPopover.classList.add('is-hidden');
    el.slotPopover.classList.toggle('is-hidden');
  });

  document.getElementById('btn-photo-views').addEventListener('click', () => {
    el.slotPopover.classList.add('is-hidden');
    el.viewsPopover.classList.toggle('is-hidden');
  });

  PHOTO_VIEWS.forEach((v) => {
    const b = document.createElement('button');
    b.className = 'view-item-btn';
    b.textContent = v.name;
    b.addEventListener('click', () => {
      isFloorPlan = false;
      selectedTable = null;
      el.fpPanel.classList.add('is-hidden');
      el.fpLabel.textContent = 'Floor plan';
      el.seatBar.classList.add('is-hidden');
      el.viewsPopover.classList.add('is-hidden');
      el.entranceCue.classList.add('is-hidden');
      updateFloorPlanRings();
      walkCtrl.moveTo(new THREE.Vector3(...v.pos), new THREE.Vector3(...v.target), 'walk');
    });
    el.viewsList.appendChild(b);
  });

  ['slot-date', 'slot-time', 'slot-guests'].forEach((id) => {
    document.getElementById(id).addEventListener('change', (e) => {
      if (id === 'slot-date') slot.date = e.target.value;
      if (id === 'slot-time') slot.time = e.target.value;
      if (id === 'slot-guests') slot.guests = Number(e.target.value);
      updateSlotLabels();
    });
  });

  document.getElementById('btn-floor-plan').addEventListener('click', () => toggleFloorPlan());
  document.getElementById('btn-fp-back').addEventListener('click', () => toggleFloorPlan(false));
  document.getElementById('btn-stand-up').addEventListener('click', standUp);
  el.btnReserve.addEventListener('click', openReservationModal);

  document.getElementById('btn-seat-prev').addEventListener('click', () => {
    if (!selectedTable) return;
    const idx = tableRecords.findIndex((t) => t.id === selectedTable.id);
    const prev = tableRecords[(idx - 1 + tableRecords.length) % tableRecords.length];
    selectTableAndSeat(prev, 1);
  });
  document.getElementById('btn-seat-next').addEventListener('click', () => {
    if (!selectedTable) return;
    const idx = tableRecords.findIndex((t) => t.id === selectedTable.id);
    const next = tableRecords[(idx + 1) % tableRecords.length];
    selectTableAndSeat(next, 1);
  });

  // Snapshot download
  document.getElementById('btn-snapshot').addEventListener('click', () => {
    const a = document.createElement('a');
    a.href = renderer.domElement.toDataURL('image/png');
    a.download = `lenkas-dine-${lighting.getMood()}.png`;
    a.click();
  });

  // Subtle synthesized ocean surf audio toggle
  document.getElementById('btn-audio').addEventListener('click', (e) => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const bufferSize = audioCtx.sampleRate * 2;
      const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
      const out = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) out[i] = Math.random() * 2 - 1;
      const whiteNoise = audioCtx.createBufferSource();
      whiteNoise.buffer = noiseBuffer;
      whiteNoise.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      const gain = audioCtx.createGain();
      gain.gain.value = 0.04;
      whiteNoise.connect(filter).connect(gain).connect(audioCtx.destination);
      whiteNoise.start();
      audioPlaying = true;
    } else if (audioPlaying) {
      audioCtx.suspend();
      audioPlaying = false;
    } else {
      audioCtx.resume();
      audioPlaying = true;
    }
    e.currentTarget.textContent = audioPlaying ? '🔊' : '🔇';
  });

  // Reservation modal handlers
  document.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      document.querySelectorAll('.chip').forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      selectedOccasion = chip.dataset.occasion;
    });
  });

  let lastConfirmed = null;
  document.getElementById('btn-modal-close').addEventListener('click', () => el.modal.classList.add('is-hidden'));
  document.getElementById('btn-res-back').addEventListener('click', () => el.modal.classList.add('is-hidden'));
  document.getElementById('btn-confirm-done').addEventListener('click', () => {
    el.modal.classList.add('is-hidden');
    renderFloorPlanList();
    renderSeatBar();
  });
  document.getElementById('btn-add-cal').addEventListener('click', () => {
    if (lastConfirmed) downloadICS(lastConfirmed);
  });

  el.form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!selectedTable) return;
    const reqDate = document.getElementById('res-date').value;
    const reqTime = document.getElementById('res-time').value;
    const reqGuests = Number(document.getElementById('res-guests').value);
    const conflict =
      selectedTable.bookedSlots.includes(`${reqDate}|${reqTime}`) ||
      bookings.some((b) => b.tableId === selectedTable.id && b.date === reqDate && b.time === reqTime);
    const resError = document.getElementById('res-error');
    if (conflict) {
      resError.textContent = `Table ${selectedTable.id} is already booked on ${reqDate} at ${reqTime}. Please pick another time or table.`;
      resError.classList.remove('is-hidden');
      return;
    }
    resError.classList.add('is-hidden');
    const ref = `LNK-${Math.floor(1000 + Math.random() * 9000)}`;
    const record = {
      ref,
      tableId: selectedTable.id,
      seatNumber: selectedSeat,
      zoneName: selectedTable.zoneInfo.name,
      date: reqDate,
      time: reqTime,
      guests: reqGuests,
      name: document.getElementById('res-name').value.trim(),
      phone: document.getElementById('res-phone').value.trim(),
      occasion: selectedOccasion,
      note: document.getElementById('res-note').value.trim(),
    };
    saveBooking(record);
    lastConfirmed = record;
    el.confirmSummary.textContent = `${record.name} · Table ${record.tableId} (${record.zoneName}) · ${record.date} at ${record.time} for ${record.guests} guests.`;
    el.confirmCode.textContent = ref;
    el.form.classList.add('is-hidden');
    el.confirmed.classList.remove('is-hidden');
  });

  // Hover & Click raycasting on seats/tables
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();

  renderer.domElement.addEventListener('pointermove', (e) => {
    if (walkCtrl.state.isDragging || !el.modal.classList.contains('is-hidden')) {
      el.tooltip.classList.add('is-hidden');
      return;
    }
    ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length === 0) {
      el.tooltip.classList.add('is-hidden');
      return;
    }
    const { tableId } = hits[0].object.userData;
    const table = tableRecords.find((t) => t.id === tableId);
    if (!table) return;

    const booked = isTableBooked(table);
    const small = isTableTooSmall(table);
    el.ttZone.textContent = table.zoneInfo.name.toUpperCase();
    el.ttBadge.textContent = booked ? '● Booked' : small ? '● Too small' : '● Available';
    el.ttBadge.classList.toggle('is-booked', booked || small);
    el.ttTable.textContent = table.isBar ? `Bar Stool ${table.id}` : `Table ${table.id}`;
    el.ttMeta.textContent = `${table.seats} ${table.seats === 1 ? 'seat' : 'seats'} · from ${formatRupees(table.zoneInfo.minSpend)}`;
    el.ttStatus.textContent = booked
      ? 'Taken at this time'
      : small
        ? `Fits up to ${table.seats} guests`
        : 'Click to sit and inspect view';

    el.tooltip.style.left = `${Math.min(window.innerWidth - 250, e.clientX + 16)}px`;
    el.tooltip.style.top = `${Math.min(window.innerHeight - 140, e.clientY + 16)}px`;
    el.tooltip.classList.remove('is-hidden');
  });

  renderer.domElement.addEventListener('click', (e) => {
    el.slotPopover.classList.add('is-hidden');
    el.viewsPopover.classList.add('is-hidden');
    if (walkCtrl.state.dragDistance > 6) return;
    ndc.x = (e.clientX / window.innerWidth) * 2 - 1;
    ndc.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const { tableId, seatNumber } = hits[0].object.userData;
      const table = tableRecords.find((t) => t.id === tableId);
      if (table) {
        el.tooltip.classList.add('is-hidden');
        selectTableAndSeat(table, seatNumber);
        return;
      }
    }
    walkCtrl.tryClickFloor(e.clientX, e.clientY);
  });

  walkCtrl.state.onStepInside = () => {
    el.entranceCue.classList.add('is-hidden');
  };

  updateSlotLabels();

  return {
    updateMarkers: updateFloorPlanMarkers,
    selectTableById: (id) => {
      const t = tableRecords.find((r) => r.id === id) || tableRecords[0];
      if (t) selectTableAndSeat(t, 1);
    },
    toggleFloorPlan,
  };
}
