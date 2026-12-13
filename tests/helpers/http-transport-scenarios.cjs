const assert = require('node:assert/strict');
module.exports = async fixture => {
  const { pages, h, httpTransport, base, waitFor } = fixture;
  const [gm, p1, p2, p3, p4] = pages;
  assert.deepEqual(await Promise.all(pages.map(page => page.evaluate(() => wsClient.transport))), ['ws','ws','http','ws','http']);
  console.log('PASS HTTP: two browsers with blocked WebSocket join the same room as three WS browsers');
  await p2.evaluate(() => wsClient.send(JSON.stringify({type:'ping',roomId:currentRoomId})));
  await p2.waitForFunction(() => RealtimeDebug.events().some(e=>e.type === 'pong'));

  const privatePeer = [...httpTransport.peers.values()].find(peer => peer.actorId === 'user-2');
  assert.equal((await fetch(base + '/api/realtime/' + privatePeer.id + '/events?after=0')).status, 401);
  assert.equal((await fetch(base + '/api/realtime/' + privatePeer.id + '/events?after=0', {headers:{Authorization:'Bearer user-1'}})).status, 410);
  const foreign = await fetch(base + '/api/realtime/' + privatePeer.id + '/commands', {method:'POST',headers:{Authorization:'Bearer user-2','Content-Type':'application/json'},body:JSON.stringify({messages:[{type:'ping',roomId:'another-room',__wsNonce:'invalid-room'}]})});
  assert.equal(foreign.status, 400);
  console.log('PASS HTTP: authentication and private connection ownership prevent cross-user and cross-room access');

  await p2.evaluate(() => sendMessage({type:'movePlayer',id:'player-2',x:30,y:20}));
  for (const page of pages) await page.waitForFunction(() => lastState.players.find(p=>p.id==='player-2').x === 30);
  await waitFor(() => fixture.mapHarness.tokens.get('map-1::player-2').x === 30, 'HTTP movement persisted');

  const context = p2.context(); let lost = false;
  await context.route('**/api/realtime/*/commands', async route => {
    if (!lost && route.request().postDataJSON().messages.some(m => m.type === 'sheetPatch')) {
      lost = true; await route.fetch(); await route.abort();
    } else await route.continue();
  });
  await p2.evaluate(() => sendMessage({type:'patchPlayerSheet',id:'player-2',requestId:'http-lost-post',ops:[{path:['parsed','notes','entries'],value:[{text:'HTTP lost response'}]}]}));
  for (const page of pages) await page.waitForFunction(() => lastState.players[1].sheet.parsed.notes.entries[0].text === 'HTTP lost response');
  await p2.waitForFunction(() => wsClient.outbox.length === 0);
  assert.equal(lost, true);
  assert.equal(h.database().players[1].sheetRevision, 1, 'accepted patch was not executed twice after losing POST response');
  await context.unroute('**/api/realtime/*/commands');
  console.log('PASS HTTP: movement reaches WS peers; a lost POST response retries without applying a sheet command twice');

  let lostPoll = false;
  await context.route('**/api/realtime/*/events?*', async route => {
    const response = await route.fetch();
    if (!lostPoll && (await response.json()).frames?.some(f => f.event.type === 'sheetPatch')) { lostPoll = true; await route.abort(); }
    else await route.fulfill({response});
  });
  await p1.evaluate(() => sendMessage({type:'patchPlayerSheet',id:'player-1',requestId:'http-lost-poll',ops:[{path:['parsed','notes','entries'],value:[{text:'HTTP poll replay'}]}]}));
  await p2.waitForFunction(() => lastState.players[0].sheet.parsed.notes.entries[0].text === 'HTTP poll replay');
  assert.equal(lostPoll, true); await context.unroute('**/api/realtime/*/events?*');
  console.log('PASS HTTP: a lost event response is redelivered from the acknowledged inbox');

  const oldId = await p2.evaluate(() => wsClient.connectionId);
  const reads = fixture.syncControls.rowReads;
  httpTransport.peers.get(oldId).close();
  await p2.waitForFunction(old => wsClient.__joined && wsClient.connectionId && wsClient.connectionId !== old, oldId);
  assert.equal(fixture.syncControls.rowReads, reads, 'expired HTTP connection resumes from event journal');
  console.log('PASS HTTP: expired transport resumes without rereading database tables');

  await p3.evaluate(() => wsClient.native.close());
  await p3.waitForFunction(() => wsClient.transport === 'http' && wsClient.__joined);
  await p2.evaluate(() => sendMessage({type:'diceEvent',event:{localNonce:'http-dice',fromName:'HTTP player',sides:20,count:1,rolls:[18],total:18,bonus:0,kindText:'HTTP test'}}));
  for (const page of pages) await page.waitForFunction(() => RealtimeDebug.events().some(e=>e.type === 'diceEvent'));
  for (const page of pages) await page.waitForFunction(() => DiceTable.inspect().state === 'settled' && DiceTable.inspect().results.some(r=>r.total===18));
  console.log('PASS HTTP: a live WebSocket failure switches to HTTPS; dice animate for all five browsers');

  await require('./live-sync-scenarios.cjs')(fixture);
  await gm.evaluate(() => requestCombatCommand('startInitiative', {combatantIds:['player-1','player-2','player-3','player-4']}));
  for (const page of pages) await page.waitForFunction(() => lastState.phase === 'initiative');
  await Promise.all([p1,p2,p3,p4].map((page,index) => page.evaluate(index => requestCombatCommand('roll',{updates:[{playerId:'player-'+(index+1),total:12+index}]}), index)));
  for (const page of pages) await page.waitForFunction(() => lastState.players.filter(p=>p.isBase).every(p=>p.hasRolledInitiative));
  await gm.evaluate(() => requestCombatCommand('startCombat'));
  for (const page of pages) await page.waitForFunction(() => lastState.phase === 'combat');
  await gm.evaluate(() => requestCombatCommand('endTurn'));
  const epoch = await gm.evaluate(() => lastState.turnEpoch);
  for (const page of pages) await page.waitForFunction(epoch => lastState.turnEpoch === epoch, epoch);
  console.log('PASS HTTP: mixed transports synchronize initiative, combat and turn changes');
};
