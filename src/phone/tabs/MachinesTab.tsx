import { useEffect, useState } from 'react'
import { Button } from 'even-toolkit/web/button'
import { ListItem } from 'even-toolkit/web/list-item'
import { StatusDot } from 'even-toolkit/web/status-dot'
import { CANDIDATE_ORIGINS } from '../../config'
import type { ConnectOffer, Fleet, FleetState, FoundMachine } from '../../fleet'
import type { DiagStep } from '../../t3/diagnose'
import { DEMO_ID } from '../../t3/demo'
import { Diagnostics, PairForm, Section, SwipeRow } from '../ui'

/** Paired machines, ones found nearby, and adding more. */
export function MachinesTab({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const [found, setFound] = useState<FoundMachine[]>([])
  useEffect(() => {
    if (!CANDIDATE_ORIGINS.length) return
    let live = true
    const scan = () => fleet.discover(CANDIDATE_ORIGINS).then(f => live && setFound(f))
    void scan()
    const timer = setInterval(scan, 20_000)
    return () => { live = false; clearInterval(timer) }
  }, [fleet, state.machines.length])

  const [offers, setOffers] = useState<ConnectOffer[]>([])
  const [offerOpen, setOfferOpen] = useState('')
  const routes = state.machines.map(m => [m.id, m.link, m.host, m.automatic].join()).join(';')
  useEffect(() => {
    let live = true
    void fleet.connectOffers().then(o => live && setOffers(o))
    return () => { live = false }
  }, [fleet, routes])

  const [diag, setDiag] = useState<Record<string, DiagStep[] | 'running'>>({})
  const test = (id: string) => {
    setDiag(d => ({ ...d, [id]: 'running' }))
    void fleet.diagnose(id).then(steps => setDiag(d => ({ ...d, [id]: steps })))
  }
  const [addOpen, setAddOpen] = useState(false)

  return (
    <>
      <Section
        label="Machines"
        note={state.machines.length + state.offMachines.length > 0
          ? 'Swipe a machine right to turn it off, or left to remove it. With both addresses paired, Tailscale is used first and T3 Connect when it is out of reach.'
          : 'Use the machine’s Tailscale address (ends in .ts.net) for private access, or its T3 Connect address (ends in .t3coderelay.com).'}
      >
        {[...state.machines, ...state.offMachines].map(m => (
          <div key={m.id}>
            <SwipeRow
              title={m.label}
              subtitle={m.off
                ? [m.host, 'Off: threads hidden'].join(' · ')
                : [m.automatic ? `Auto · ${m.route}` : m.route, m.link === 'live' ? 'Connected' : m.link === 'retrying' ? 'Reconnecting' : 'Connecting', m.canOperate ? '' : 'Read-only', m.host].filter(Boolean).join(' · ')}
              leading={<StatusDot connected={!m.off && m.link === 'live'} />}
              dim={m.off}
              trailing={m.off ? undefined : <Button size="sm" variant="secondary" onClick={() => test(m.id)}>Test</Button>}
              leftAction={m.id === DEMO_ID ? undefined : { label: m.off ? 'Turn on' : 'Turn off', onPress: () => fleet.setMachineOn(m.id, m.off) }}
              onDelete={() => { if (confirm(m.id === DEMO_ID ? "Remove demo?" : `Remove ${m.label} from this phone? You’ll need to revoke its sessions separately on the server.`)) return fleet.remove(m.id) }}
            />
            {!m.off && diag[m.id] && <Diagnostics steps={diag[m.id]} />}
          </div>
        ))}
        {found.map(f => <PairForm key={f.origin} fleet={fleet} origin={f.origin} label={`${f.label} found nearby`} />)}
        {offers.map(o => offerOpen === o.id
          ? <PairForm key={o.id} fleet={fleet} origin={o.origin} label={`T3 Connect for ${o.label}`} initial={o.permissions} />
          : <ListItem key={o.id} title={`Add T3 Connect for ${o.label}`} subtitle="Keeps working when Tailscale is off" onPress={() => setOfferOpen(o.id)} />)}
        {(addOpen || (!state.machines.length && !found.length))
          ? <PairForm fleet={fleet} />
          : <ListItem title="Add a machine or another address" onPress={() => setAddOpen(true)} />}
        {!fleet.demoActive && <ListItem title="Try the demo" subtitle="Sample threads, no server needed" onPress={() => void fleet.startDemo()} />}
      </Section>
    </>
  )
}
