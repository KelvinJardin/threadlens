import { useCallback, useEffect, useState } from 'react'
import { Button } from 'even-toolkit/web/button'
import { ListItem } from 'even-toolkit/web/list-item'
import { StatusDot } from 'even-toolkit/web/status-dot'
import { IcGuideChevronSmallDrillDown } from 'even-toolkit/web/icons/svg-icons'
import { CANDIDATE_ORIGINS } from '../../config'
import type { ConnectOffer, Fleet, FleetState, FoundMachine } from '../../fleet'
import type { DiagStep } from '../../t3/diagnose'
import { DEMO_ID } from '../../t3/demo'
import { ConfirmSheet, Diagnostics, PairForm, Section, ToggleRow } from '../ui'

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
  const [expanded, setExpanded] = useState('')
  const [removing, setRemoving] = useState<{ id: string; label: string } | null>(null)
  const closeSheet = useCallback(() => setRemoving(null), [])

  return (
    <>
      <Section
        label={state.machines.length + state.offMachines.length > 0 ? 'Paired with this phone' : 'Connect a machine'}
        note={state.machines.length + state.offMachines.length > 0
          ? 'With both addresses paired, Tailscale is used first and T3 Connect when it is out of reach.'
          : 'Use the machine’s Tailscale address (ends in .ts.net) for private access, or its T3 Connect address (ends in .t3coderelay.com).'}
      >
        {[...state.machines, ...state.offMachines].map(m => (
          <div key={m.id} className="bg-surface">
            <button type="button" aria-expanded={expanded === m.id} onClick={() => setExpanded(id => (id === m.id ? '' : m.id))} className="flex w-full cursor-pointer items-center gap-4 p-4 text-left">
              <StatusDot connected={!m.off && m.link === 'live'} />
              <span className={`min-w-0 flex-1 ${m.off ? 'opacity-50' : ''}`}>
                <span className="block truncate text-[15px] tracking-[-0.15px]">{m.label}</span>
                <span className="mt-1 block truncate text-[13px] text-text-dim">
                  {m.off
                    ? 'Off: threads hidden'
                    : [m.automatic ? `Auto · ${m.route}` : m.route, m.link === 'live' ? 'Connected' : m.link === 'retrying' ? 'Reconnecting' : 'Connecting', m.canOperate ? '' : 'Read-only'].filter(Boolean).join(' · ')}
                </span>
              </span>
              <IcGuideChevronSmallDrillDown width={24} height={24} className={`shrink-0 ${expanded === m.id ? 'rotate-180' : ''}`} />
            </button>
            {expanded === m.id && (
              <div>
                {m.id !== DEMO_ID && <ToggleRow label="Use this machine" hint={m.host} checked={!m.off} onChange={on => void fleet.setMachineOn(m.id, on)} />}
                {!m.off && diag[m.id] && <Diagnostics steps={diag[m.id]} />}
                <div className="flex justify-end gap-2 px-4 py-3">
                  <Button size="sm" variant="danger" onClick={() => setRemoving(m)}>Remove</Button>
                  {!m.off && m.id !== DEMO_ID && <Button size="sm" variant="secondary" onClick={() => test(m.id)}>Test connection</Button>}
                </div>
              </div>
            )}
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
      {removing && (
        <ConfirmSheet
          title={removing.id === DEMO_ID ? 'Remove the demo?' : `Remove ${removing.label}?`}
          text={removing.id === DEMO_ID ? undefined : 'This phone forgets it. You’ll need to revoke its sessions separately on the server.'}
          confirm="Remove"
          onConfirm={() => void fleet.remove(removing.id)}
          onClose={closeSheet}
        />
      )}
    </>
  )
}
