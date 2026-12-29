import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { getJson } from '../api/client.js';

type Props<Item, Key extends string> = {
  title: string;
  description: string;
  path: string;
  collection: Key;
  emptyMessage: string;
  renderItem: (item: Item) => ReactNode;
};

type LoadState<Item> =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; items: Item[] };

export function CapabilityCard<Item extends { _id?: string } | { rank: number }, Key extends string>({
  title, description, path, collection, emptyMessage, renderItem,
}: Props<Item, Key>) {
  const [state, setState] = useState<LoadState<Item>>({ status: 'loading' });
  const label = title.toLowerCase();

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    getJson<Record<Key, Item[]>>(path).then(
      (data) => {
        if (active) {
          const items = data?.[collection];
          setState(Array.isArray(items) ? { status: 'ready', items } : { status: 'error' });
        }
      },
      () => {
        if (active) setState({ status: 'error' });
      },
    );
    return () => { active = false; };
  }, [path, collection]);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">{title}</h2>
        <p>{description}</p>
        {state.status === 'loading' && <p role="status">Loading {label}...</p>}
        {state.status === 'error' && <p role="alert">Unable to load {label}.</p>}
        {state.status === 'ready' && (
          state.items.length === 0 ? <p role="status">{emptyMessage}</p> : (
            <ul>
              {state.items.map((item, index) => (
                <li key={'rank' in item ? item.rank : item._id ?? index}>{renderItem(item)}</li>
              ))}
            </ul>
          )
        )}
      </div>
    </section>
  );
}
