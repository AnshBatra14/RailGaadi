import React, { useState, useEffect, useRef } from 'react';
import { Search, X, History, Train as TrainIcon, ArrowRight, Loader2, Ticket, AlertTriangle, ArrowUpDown } from 'lucide-react';
import { fetchTrainSearch, fetchTrainsBetween, fetchStationSuggestions, type TrainSearchResult, type TrainBetweenResult, type StationItem } from '../../services/api';

interface TrainSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTrain: (trainId: string) => void;
  recentSearches: TrainSearchResult[];
  onAddRecent: (train: TrainSearchResult) => void;
  onClearRecent: () => void;
}

const QUICK_STATIONS = [
  { code: 'MMCT', name: 'Mumbai Central' },
  { code: 'NDLS', name: 'New Delhi' },
  { code: 'BVI', name: 'Borivali' },
  { code: 'ST', name: 'Surat' },
  { code: 'HWH', name: 'Howrah' },
  { code: 'SBC', name: 'Bengaluru' },
  { code: 'MAS', name: 'Chennai' },
  { code: 'ADI', name: 'Ahmedabad' },
  { code: 'PNBE', name: 'Patna' },
  { code: 'PUNE', name: 'Pune' }
];

export const TrainSearchModal: React.FC<TrainSearchModalProps> = ({
  isOpen,
  onClose,
  onSelectTrain,
  recentSearches,
  onAddRecent,
  onClearRecent
}) => {
  const [searchMode, setSearchMode] = useState<'train' | 'between'>('train');

  // Single Train Search State
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TrainSearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Station-to-Station Search State
  const todayStr = new Date().toISOString().split('T')[0];

  const [fromQuery, setFromQuery] = useState('Mumbai Central (MMCT)');
  const [fromCode, setFromCode] = useState('MMCT');
  const [fromSuggestions, setFromSuggestions] = useState<StationItem[]>([]);
  const [showFromDropdown, setShowFromDropdown] = useState(false);

  const [toQuery, setToQuery] = useState('New Delhi (NDLS)');
  const [toCode, setToCode] = useState('NDLS');
  const [toSuggestions, setToSuggestions] = useState<StationItem[]>([]);
  const [showToDropdown, setShowToDropdown] = useState(false);

  const [betweenDate, setBetweenDate] = useState(todayStr);
  const [betweenResults, setBetweenResults] = useState<TrainBetweenResult[]>([]);
  const [betweenLoading, setBetweenLoading] = useState(false);
  const [betweenSearched, setBetweenSearched] = useState(false);
  const [sortBy, setSortBy] = useState<'departure' | 'arrival' | 'duration' | 'availability' | 'fare'>('departure');

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResults([]);
    }
  }, [isOpen]);

  // Debounced search logic for Train Number / Name
  useEffect(() => {
    if (searchMode !== 'train' || !query.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await fetchTrainSearch(query);
        setResults(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query, searchMode]);

  // Fetch "From" Station suggestions as user types
  useEffect(() => {
    if (searchMode !== 'between' || !showFromDropdown) return;
    const timer = setTimeout(async () => {
      try {
        const list = await fetchStationSuggestions(fromQuery);
        setFromSuggestions(list);
      } catch (err) {
        console.error(err);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [fromQuery, showFromDropdown, searchMode]);

  // Fetch "To" Station suggestions as user types
  useEffect(() => {
    if (searchMode !== 'between' || !showToDropdown) return;
    const timer = setTimeout(async () => {
      try {
        const list = await fetchStationSuggestions(toQuery);
        setToSuggestions(list);
      } catch (err) {
        console.error(err);
      }
    }, 150);
    return () => clearTimeout(timer);
  }, [toQuery, showToDropdown, searchMode]);

  // Execute Station to Station search
  const handleSearchBetween = async () => {
    const fromVal = fromCode || fromQuery;
    const toVal = toCode || toQuery;

    if (!fromVal.trim() || !toVal.trim()) return;
    setBetweenLoading(true);
    setBetweenSearched(true);
    setShowFromDropdown(false);
    setShowToDropdown(false);

    try {
      const trains = await fetchTrainsBetween(fromVal.trim(), toVal.trim(), betweenDate);
      setBetweenResults(trains);
    } catch (err) {
      console.error('Error in search between stations:', err);
      setBetweenResults([]);
    } finally {
      setBetweenLoading(false);
    }
  };

  const handleSelect = (item: { id: string; number: string; name: string; origin?: string; destination?: string }) => {
    onAddRecent({
      id: item.id || item.number,
      number: item.number,
      name: item.name,
      origin: item.origin || '',
      destination: item.destination || ''
    });
    onSelectTrain(item.id || item.number);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(15, 23, 42, 0.7)',
      backdropFilter: 'blur(8px)',
      display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
      paddingTop: '6vh', paddingBottom: '6vh', overflowY: 'auto'
    }} onClick={onClose}>
      <div style={{
        background: 'var(--surface)',
        width: '94%', maxWidth: '740px',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-lg)',
        border: '1px solid var(--border)',
        overflow: 'hidden',
        animation: 'fadeIn 0.2s ease',
        display: 'flex', flexDirection: 'column'
      }} onClick={e => e.stopPropagation()}>

        {/* Modal Header & Search Mode Toggle Tabs */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid var(--border)',
          background: 'var(--surface-elevated)'
        }}>
          <div style={{ display: 'flex', gap: '8px', background: 'var(--background)', padding: '4px', borderRadius: '999px', border: '1px solid var(--border)' }}>
            <button
              onClick={() => setSearchMode('train')}
              style={{
                padding: '6px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 700,
                background: searchMode === 'train' ? 'var(--accent)' : 'transparent',
                color: searchMode === 'train' ? '#ffffff' : 'var(--text-secondary)',
                transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <TrainIcon size={15} />
              <span>By Train # / Name</span>
            </button>

            <button
              onClick={() => setSearchMode('between')}
              style={{
                padding: '6px 16px', borderRadius: '999px', fontSize: '13px', fontWeight: 700,
                background: searchMode === 'between' ? 'var(--accent)' : 'transparent',
                color: searchMode === 'between' ? '#ffffff' : 'var(--text-secondary)',
                transition: 'all 0.2s ease', display: 'flex', alignItems: 'center', gap: '6px'
              }}
            >
              <Ticket size={15} />
              <span>Between Stations & Tickets</span>
            </button>
          </div>

          <button onClick={onClose} style={{ color: 'var(--text-tertiary)', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        {/* MODE 1: SEARCH BY TRAIN NUMBER OR NAME */}
        {searchMode === 'train' && (
          <div>
            <div style={{
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '14px 20px', borderBottom: '1px solid var(--border)',
              background: 'var(--surface)'
            }}>
              <Search size={20} color="#60a5fa" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Type train number (e.g. 12951) or name (e.g. Rajdhani)..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                style={{
                  flex: 1, border: 'none', outline: 'none', background: 'transparent',
                  fontSize: '15px', color: 'var(--text-primary)', fontWeight: 500
                }}
              />
              {loading ? (
                <Loader2 size={18} color="var(--accent)" style={{ animation: 'spin 1s linear infinite' }} />
              ) : query ? (
                <button onClick={() => setQuery('')} style={{ color: 'var(--text-tertiary)' }}>
                  <X size={18} />
                </button>
              ) : null}
            </div>

            <div style={{ maxHeight: '420px', overflowY: 'auto', padding: '12px 0' }}>
              {query.trim().length > 0 ? (
                results.length > 0 ? (
                  <div>
                    <div style={{ padding: '4px 20px 8px 20px', fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                      Matching Trains ({results.length})
                    </div>
                    {results.map((train) => (
                      <div
                        key={train.id}
                        onClick={() => handleSelect(train)}
                        style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '12px 20px', cursor: 'pointer',
                          background: 'transparent', transition: 'background 0.15s ease'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                          <span style={{
                            background: 'var(--background)', padding: '6px 12px',
                            borderRadius: '8px', fontWeight: 700, fontSize: '13px',
                            color: '#60a5fa', border: '1px solid var(--border)'
                          }}>
                            #{train.number}
                          </span>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '15px', color: 'var(--text-primary)' }}>{train.name}</div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>{train.origin} → {train.destination}</div>
                          </div>
                        </div>
                        <ArrowRight size={18} color="var(--text-tertiary)" />
                      </div>
                    ))}
                  </div>
                ) : !loading ? (
                  <div style={{ padding: '36px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <TrainIcon size={32} color="var(--text-tertiary)" style={{ marginBottom: '8px' }} />
                    <p style={{ fontWeight: 600 }}>No trains found for "{query}"</p>
                    <span style={{ fontSize: '13px', color: 'var(--text-tertiary)' }}>Try searching by train number like 12951, 12002, 12301</span>
                  </div>
                ) : null
              ) : (
                <div>
                  {recentSearches.length > 0 && (
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 20px 8px 20px', fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <History size={13} />
                          <span>Recent Searches</span>
                        </div>
                        <button onClick={onClearRecent} style={{ fontSize: '11px', color: '#60a5fa', cursor: 'pointer' }}>Clear</button>
                      </div>
                      {recentSearches.map(train => (
                        <div
                          key={train.id}
                          onClick={() => handleSelect(train)}
                          style={{
                            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                            padding: '10px 20px', cursor: 'pointer', transition: 'background 0.15s ease'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <span style={{ fontWeight: 700, fontSize: '12px', color: '#60a5fa', background: 'var(--background)', padding: '3px 8px', borderRadius: '6px' }}>#{train.number}</span>
                            <div>
                              <div style={{ fontWeight: 600, fontSize: '14px', color: 'var(--text-primary)' }}>{train.name}</div>
                              <div style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>{train.origin} → {train.destination}</div>
                            </div>
                          </div>
                          <ArrowRight size={16} color="var(--text-tertiary)" />
                        </div>
                      ))}
                    </div>
                  )}

                  <div style={{ padding: '16px 20px', borderTop: recentSearches.length > 0 ? '1px solid var(--border)' : 'none' }}>
                    <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '8px' }}>
                      Popular Indian Trains
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {[
                        { id: '12951', number: '12951', name: 'Mumbai Tejas Rajdhani', origin: 'Mumbai Central', destination: 'New Delhi' },
                        { id: '12002', number: '12002', name: 'Bhopal Shatabdi', origin: 'New Delhi', destination: 'Rani Kamlapati' },
                        { id: '12301', number: '12301', name: 'Howrah Rajdhani', origin: 'Howrah', destination: 'New Delhi' },
                        { id: '12626', number: '12626', name: 'Kerala Express', origin: 'New Delhi', destination: 'Thiruvananthapuram' }
                      ].map(t => (
                        <button
                          key={t.id}
                          onClick={() => handleSelect(t)}
                          style={{
                            padding: '6px 12px', background: 'var(--background)',
                            border: '1px solid var(--border)', borderRadius: '999px',
                            fontSize: '13px', fontWeight: 500, color: 'var(--text-secondary)',
                            display: 'flex', alignItems: 'center', gap: '6px'
                          }}
                        >
                          <span style={{ fontWeight: 700, color: '#60a5fa' }}>#{t.number}</span>
                          <span>{t.name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* MODE 2: SEARCH BETWEEN STATIONS & TICKET AVAILABILITY */}
        {searchMode === 'between' && (
          <div style={{ padding: '20px' }}>
            {/* Station Input Controls with Live Autocomplete Suggestions */}
            <div style={{
              display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '14px', marginBottom: '16px'
            }}>

              {/* FROM STATION AUTOCOMPLETE */}
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  From Station (Code or Name)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Type station name or code (e.g. Mumbai, MMCT)..."
                    value={fromQuery}
                    onFocus={() => setShowFromDropdown(true)}
                    onChange={e => {
                      setFromQuery(e.target.value);
                      setFromCode(e.target.value.toUpperCase());
                      setShowFromDropdown(true);
                    }}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '10px',
                      border: '1px solid var(--border)', background: 'var(--background)',
                      color: 'var(--text-primary)', fontWeight: 600, fontSize: '13px'
                    }}
                  />
                  {fromCode && (
                    <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: '#3b82f6', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                      {fromCode}
                    </span>
                  )}
                </div>

                {/* From Station Suggestions Dropdown */}
                {showFromDropdown && fromSuggestions.length > 0 && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: '10px', marginTop: '4px', boxShadow: 'var(--shadow-lg)',
                    maxHeight: '220px', overflowY: 'auto'
                  }}>
                    {fromSuggestions.map(st => (
                      <div
                        key={st.code}
                        onClick={() => {
                          setFromQuery(`${st.name} (${st.code})`);
                          setFromCode(st.code);
                          setShowFromDropdown(false);
                        }}
                        style={{
                          padding: '10px 14px', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          borderBottom: '1px solid var(--border)'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>{st.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{st.city}, {st.state}</div>
                        </div>
                        <span style={{ background: 'var(--background)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, color: '#60a5fa' }}>
                          {st.code}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TO STATION AUTOCOMPLETE */}
              <div style={{ position: 'relative' }}>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  To Station (Code or Name)
                </label>
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="Type station name or code (e.g. Delhi, NDLS)..."
                    value={toQuery}
                    onFocus={() => setShowToDropdown(true)}
                    onChange={e => {
                      setToQuery(e.target.value);
                      setToCode(e.target.value.toUpperCase());
                      setShowToDropdown(true);
                    }}
                    style={{
                      width: '100%', padding: '10px 14px', borderRadius: '10px',
                      border: '1px solid var(--border)', background: 'var(--background)',
                      color: 'var(--text-primary)', fontWeight: 600, fontSize: '13px'
                    }}
                  />
                  {toCode && (
                    <span style={{ position: 'absolute', right: '10px', top: '50%', transform: 'translateY(-50%)', background: '#3b82f6', color: '#fff', fontSize: '10px', fontWeight: 800, padding: '2px 6px', borderRadius: '4px' }}>
                      {toCode}
                    </span>
                  )}
                </div>

                {/* To Station Suggestions Dropdown */}
                {showToDropdown && toSuggestions.length > 0 && (
                  <div style={{
                    position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100,
                    background: 'var(--surface)', border: '1px solid var(--border)',
                    borderRadius: '10px', marginTop: '4px', boxShadow: 'var(--shadow-lg)',
                    maxHeight: '220px', overflowY: 'auto'
                  }}>
                    {toSuggestions.map(st => (
                      <div
                        key={st.code}
                        onClick={() => {
                          setToQuery(`${st.name} (${st.code})`);
                          setToCode(st.code);
                          setShowToDropdown(false);
                        }}
                        style={{
                          padding: '10px 14px', cursor: 'pointer',
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          borderBottom: '1px solid var(--border)'
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: 700, fontSize: '13px', color: 'var(--text-primary)' }}>{st.name}</div>
                          <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{st.city}, {st.state}</div>
                        </div>
                        <span style={{ background: 'var(--background)', border: '1px solid var(--border)', padding: '2px 6px', borderRadius: '4px', fontSize: '11px', fontWeight: 800, color: '#60a5fa' }}>
                          {st.code}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* DATE SELECTOR */}
              <div>
                <label style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', display: 'block', marginBottom: '4px' }}>
                  Journey Date
                </label>
                <input
                  type="date"
                  value={betweenDate}
                  onChange={e => e.target.value && setBetweenDate(e.target.value)}
                  style={{
                    width: '100%', padding: '9px 12px', borderRadius: '10px',
                    border: '1px solid var(--border)', background: 'var(--background)',
                    color: 'var(--text-primary)', fontWeight: 600, fontSize: '13px'
                  }}
                />
              </div>
            </div>

            {/* Quick Stations Pills */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)' }}>Popular Stations:</span>
              {QUICK_STATIONS.map(s => (
                <button
                  key={s.code}
                  onClick={() => {
                    setFromQuery(`${s.name} (${s.code})`);
                    setFromCode(s.code);
                    setShowFromDropdown(false);
                  }}
                  style={{
                    padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 700,
                    background: 'var(--background)', border: '1px solid var(--border)', color: '#60a5fa'
                  }}
                >
                  {s.name} ({s.code})
                </button>
              ))}
            </div>

            {/* Search Action Button */}
            <button
              onClick={handleSearchBetween}
              disabled={betweenLoading || (!fromCode && !fromQuery.trim()) || (!toCode && !toQuery.trim())}
              style={{
                width: '100%', padding: '12px', borderRadius: '12px',
                background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                color: '#ffffff', fontWeight: 700, fontSize: '14px',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px',
                boxShadow: '0 4px 16px rgba(59,130,246,0.3)', opacity: betweenLoading ? 0.7 : 1
              }}
            >
              {betweenLoading ? <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} /> : <Search size={18} />}
              <span>Find Trains & Ticket Availability ({betweenDate})</span>
            </button>

            {/* Station-to-Station Search Results List */}
            {betweenSearched && (
              <div style={{ marginTop: '20px', maxHeight: '380px', overflowY: 'auto' }}>
                {betweenResults.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>
                        {betweenResults.length} Trains Running from {fromCode || fromQuery} to {toCode || toQuery} on {betweenDate}
                      </div>

                      {/* Sort By Controls */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                        <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <ArrowUpDown size={12} /> Sort By:
                        </span>

                        <button
                          onClick={() => setSortBy('departure')}
                          style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                            background: sortBy === 'departure' ? 'var(--accent)' : 'var(--background)',
                            color: sortBy === 'departure' ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border)', cursor: 'pointer'
                          }}
                        >
                          Departure
                        </button>

                        <button
                          onClick={() => setSortBy('arrival')}
                          style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                            background: sortBy === 'arrival' ? 'var(--accent)' : 'var(--background)',
                            color: sortBy === 'arrival' ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border)', cursor: 'pointer'
                          }}
                        >
                          Arrival
                        </button>

                        <button
                          onClick={() => setSortBy('duration')}
                          style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                            background: sortBy === 'duration' ? 'var(--accent)' : 'var(--background)',
                            color: sortBy === 'duration' ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border)', cursor: 'pointer'
                          }}
                        >
                          Fastest
                        </button>

                        <button
                          onClick={() => setSortBy('availability')}
                          style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                            background: sortBy === 'availability' ? 'var(--accent)' : 'var(--background)',
                            color: sortBy === 'availability' ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border)', cursor: 'pointer'
                          }}
                        >
                          Seats
                        </button>

                        <button
                          onClick={() => setSortBy('fare')}
                          style={{
                            padding: '3px 10px', borderRadius: '999px', fontSize: '11px', fontWeight: 700,
                            background: sortBy === 'fare' ? 'var(--accent)' : 'var(--background)',
                            color: sortBy === 'fare' ? '#ffffff' : 'var(--text-secondary)',
                            border: '1px solid var(--border)', cursor: 'pointer'
                          }}
                        >
                          Fare
                        </button>
                      </div>
                    </div>

                    {[...betweenResults].sort((a, b) => {
                      if (sortBy === 'departure') {
                        return (a.origin.departure || '').localeCompare(b.origin.departure || '');
                      } else if (sortBy === 'arrival') {
                        return (a.destination.arrival || '').localeCompare(b.destination.arrival || '');
                      } else if (sortBy === 'duration') {
                        return (a.durationMinutes || 0) - (b.durationMinutes || 0);
                      } else if (sortBy === 'availability') {
                        const seatsA = Math.max(...a.availabilities.map(x => x.seats || 0), 0);
                        const seatsB = Math.max(...b.availabilities.map(x => x.seats || 0), 0);
                        return seatsB - seatsA;
                      } else if (sortBy === 'fare') {
                        const minFareA = Math.min(...a.availabilities.map(x => x.fare || 99999), 99999);
                        const minFareB = Math.min(...b.availabilities.map(x => x.fare || 99999), 99999);
                        return minFareA - minFareB;
                      }
                      return 0;
                    }).map(t => (
                      <div
                        key={t.number}
                        style={{
                          background: 'var(--background)',
                          border: '1px solid var(--border)',
                          borderRadius: '16px',
                          padding: '16px',
                          display: 'flex', flexDirection: 'column', gap: '12px'
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                          <div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ padding: '2px 8px', background: '#1a2a4a', color: '#60a5fa', borderRadius: '6px', fontSize: '12px', fontWeight: 700 }}>
                                #{t.number}
                              </span>
                              <h4 style={{ fontSize: '16px', fontWeight: 700, color: 'var(--text-primary)' }}>{t.name}</h4>
                            </div>
                            <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                              {t.type} · Runs on: {t.runDays.map(d => d.toUpperCase()).join(', ')}
                            </div>
                          </div>

                          <button
                            onClick={() => handleSelect({ id: t.number, number: t.number, name: t.name })}
                            style={{
                              padding: '8px 16px', borderRadius: '999px',
                              background: 'var(--surface)', border: '1px solid #3b82f6',
                              color: '#3b82f6', fontWeight: 700, fontSize: '13px',
                              display: 'flex', alignItems: 'center', gap: '6px'
                            }}
                          >
                            <span>Track Live</span>
                            <ArrowRight size={14} />
                          </button>
                        </div>

                        {/* Timing & Distance Summary */}
                        <div style={{
                          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                          padding: '10px 14px', background: 'var(--surface)',
                          borderRadius: '10px', border: '1px solid var(--border)', fontSize: '13px'
                        }}>
                          <div>
                            <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{t.origin.departure}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{t.origin.name}</div>
                          </div>

                          <div style={{ textAlign: 'center', fontSize: '11px', color: 'var(--text-tertiary)' }}>
                            <div>{Math.floor(t.durationMinutes / 60)}h {t.durationMinutes % 60}m</div>
                            <div style={{ height: '2px', background: 'var(--border)', width: '60px', margin: '2px auto' }} />
                            <div>{t.distanceKm} km · {t.haltsBetween} halts</div>
                          </div>

                          <div style={{ textAlign: 'right' }}>
                            <div style={{ fontWeight: 800, color: 'var(--text-primary)' }}>{t.destination.arrival}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-tertiary)' }}>{t.destination.name}</div>
                          </div>
                        </div>

                        {/* Real-Time Ticket Seat Availability Cards */}
                        <div>
                          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '6px' }}>
                            Ticket Seat Availability ({betweenDate}):
                          </div>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: '8px' }}>
                            {t.availabilities.map(avail => {
                              const isAvail = avail.statusCode === 'AVAILABLE';
                              const isRac = avail.statusCode === 'RAC';
                              const badgeBg = isAvail ? 'rgba(34, 197, 94, 0.12)' : isRac ? 'rgba(245, 158, 11, 0.12)' : 'rgba(239, 68, 68, 0.12)';
                              const badgeColor = isAvail ? '#22c55e' : isRac ? '#f59e0b' : '#ef4444';

                              return (
                                <div
                                  key={avail.className}
                                  style={{
                                    background: 'var(--surface)',
                                    border: `1px solid ${badgeColor}40`,
                                    borderRadius: '10px',
                                    padding: '8px 10px',
                                    display: 'flex', flexDirection: 'column', gap: '2px'
                                  }}
                                >
                                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ fontWeight: 800, fontSize: '13px', color: 'var(--text-primary)' }}>{avail.className}</span>
                                    <span style={{ fontWeight: 700, fontSize: '12px', color: 'var(--text-secondary)' }}>₹{avail.fare}</span>
                                  </div>
                                  <div style={{
                                    fontSize: '11px', fontWeight: 800,
                                    color: badgeColor, background: badgeBg,
                                    padding: '2px 6px', borderRadius: '4px',
                                    marginTop: '2px', textAlign: 'center'
                                  }}>
                                    {avail.status}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : !betweenLoading ? (
                  <div style={{ padding: '24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                    <AlertTriangle size={28} color="var(--warning)" style={{ marginBottom: '6px' }} />
                    <p style={{ fontWeight: 600 }}>No trains found running between {fromCode || fromQuery} and {toCode || toQuery} on {betweenDate}</p>
                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>Try typing station names like Mumbai, Delhi, Surat, Howrah, Bangalore</span>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
