import { useCallback, useState } from 'react';
import { Plus, RotateCcw, ShoppingBasket } from 'lucide-react';
import { Badge, Bar, Button, Card, Collapse, Draft, Phone, Roll, Row, Stage, Text, type Act } from './kit';
import './hero-demo.css';

const initial = { draft: false, typed: '', saved: false, spend: 4800, onTrack: false };
const poster = { ...initial, saved: true, spend: 4750, onTrack: true };
const rest = { wide: { x: 385, y: 342 }, compact: { x: 272, y: 274 } };
type Scene = typeof initial;
type Translate = (key: string) => string;

async function play(a: Act<Scene>, entry: string) {
  await a.wait(700);
  await a.click({ at: 'add', x: 0.24 });
  await a.set({ draft: true });
  await a.wait(520);
  await a.click('entry');
  await a.type('typed', entry, { interval: 65 });
  a.mark('Quick entry');
  await a.wait(420);
  await a.click({ at: 'save', x: 0.16 });
  await a.set({ draft: false, saved: true });
  await a.wait(470);
  await a.set({ spend: poster.spend });
  await a.wait(970);
  a.mark('Transaction and safe-to-spend updated');
  await a.move({ at: 'goal', x: 0.16, y: 0.82 });
  await a.set({ onTrack: true });
  await a.wait(850);
  a.mark('Goal on track');
  await a.wait(2100);
  await a.click({ at: 'reset', x: 0.24 });
  await a.set(initial);
  await a.move(rest[a.layout]);
  await a.wait(900);
}

function SafeToSpend({ value, t }: { value: number; t: Translate }) {
  return (
    <Card className="pm-demo-safe" gap={5} pad="small">
      <Text>{t('land.sampleSafe')} {t('home.perDay')}</Text>
      <div className="pm-demo-balance" aria-label={'¥' + value.toLocaleString('en-US')}><Roll align="start">{'¥' + value.toLocaleString('en-US')}</Roll></div>
    </Card>
  );
}

function Goal({ onTrack, t }: { onTrack: boolean; t: Translate }) {
  return (
    <Card className="pm-demo-goal" gap={8} pad="small" data-target="goal">
      <svg className="pm-demo-ring" viewBox="0 0 48 48" width="48" height="48" aria-hidden="true">
        <circle cx="24" cy="24" r="19" />
        <circle cx="24" cy="24" r="19" pathLength="100" strokeDasharray="100" data-progress={onTrack ? 'on-track' : 'in-progress'} />
      </svg>
      <div>
        <Text>{t('home.savingsGoals')}</Text>
        <div className="pm-demo-goal-status">
          <Badge tone="success" data-goal-status={onTrack}>{t('goals.onTrack')}</Badge>
        </div>
      </div>
    </Card>
  );
}

function Activity({ scene, entry, t }: { scene: Scene; entry: string; t: Translate }) {
  return (
    <div className="pm-demo-activity">
      <Collapse open={scene.draft}>
        <div className="pm-demo-quick">
          <Draft value={scene.typed} full={entry} editing={scene.draft} data-target="entry" data-cursor="ibeam" />
          <Button variant="primary" data-target="save">{t('common.save')}</Button>
        </div>
      </Collapse>
      <Collapse open={scene.saved}>
        <Row
          className="pm-demo-transaction"
          pad={8}
          title={t('category.Food & Dining')}
          lead={<ShoppingBasket size={16} />}
          meta={<Text>−¥1,200</Text>}
        />
      </Collapse>
      {[84, 108, 66, 94, 80, 70, 93].map((w, i) => (
        <Row key={w} pad={10} className="pm-demo-filler" lead={<Bar w={24} h={24} r={7} tone={2} />} title={<Bar w={w} />} meta={<Bar w={i % 2 ? 36 : 48} />} />
      ))}
    </div>
  );
}

export default function HomeDemo({ t }: { t: Translate }) {
  const [paused, setPaused] = useState(false);
  const entry = '¥1,200 · ' + t('category.Food & Dining');
  const script = useCallback((act: Act<Scene>) => play(act, entry), [entry]);
  return (
    <div className="pm-demo">
      <button className="pm-demo-toggle" type="button" onClick={() => setPaused(!paused)}>{t(paused ? 'land.replayDemo' : 'land.pauseDemo')}</button>
      <div role="img" aria-label={t('land.demoAria')}>
        <Stage
          width={500}
          height={480}
          compact={{ below: 500, width: 358, height: 378 }}
          initial={initial}
          poster={poster}
          script={paused ? undefined : script}
          cursor={paused ? undefined : { at: rest, ripple: true }}
          className="landing-product-demo"
        >
          {(scene, _rect, layout) => (
            <Phone className="pm-demo-phone" width={layout === 'compact' ? 326 : 428} frame="silver" wallpaper="#f6f8f5">
              <div className="pm-demo-main">
                <div className="pm-demo-top">
                  <div className="pm-demo-title"><Text>{t('nav.home')}</Text><Badge>{t('top.sampleData')}</Badge></div>
                  <Button size="large" variant="ghost" className="pm-demo-reset" data-target="reset" icon={<RotateCcw size={16} />}>{t('common.reset')}</Button>
                  <Button size="large" variant="primary" data-target="add" icon={<Plus size={16} />}>{t('common.add')}</Button>
                </div>
                <div className="pm-demo-metrics">
                  <SafeToSpend value={scene.spend} t={t} />
                  <Goal onTrack={scene.onTrack} t={t} />
                </div>
                <Activity scene={scene} entry={entry} t={t} />
              </div>
            </Phone>
          )}
        </Stage>
      </div>
    </div>
  );
}
