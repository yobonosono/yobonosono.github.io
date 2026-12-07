#!/usr/bin/env ruby
# frozen_string_literal: true

require 'digest'
require 'json'
require 'net/http'
require 'rexml/document'
require 'rexml/xpath'
require 'set'
require 'socket'
require 'time'
require 'uri'
require 'thread'

POLL_SECONDS = 75
MAX_AGE_HOURS = 48
GOOGLE_QUERY = URI.encode_www_form_component('(crypto OR cryptocurrency OR bitcoin OR ethereum) (regulation OR ETF OR exchange OR stablecoin OR hack OR Fed OR rates OR adoption) when:2d')
FEEDS = [
  { name: 'CoinDesk', url: 'https://www.coindesk.com/arc/outboundfeeds/rss/', kind: 'crypto', weight: 1.15 },
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss', kind: 'crypto', weight: 1.05 },
  { name: 'The Block', url: 'https://www.theblock.co/rss.xml', kind: 'crypto', weight: 1.15 },
  { name: 'Google News · crypto search', url: "https://news.google.com/rss/search?q=#{GOOGLE_QUERY}&hl=en-US&gl=US&ceid=US:en", kind: 'aggregator', weight: 0.8 },
  { name: 'SEC press releases', url: 'https://www.sec.gov/rss/news/press.xml', kind: 'primary', weight: 1.5 },
  { name: 'Federal Reserve · monetary policy', url: 'https://www.federalreserve.gov/feeds/press_monetary.xml', kind: 'primary', weight: 1.5 }
].freeze

CATEGORIES = [
  ['ETF / fund flows', 70, ['etf', 'etfs', 'fund flows', 'inflows', 'outflows', 'institutional fund', 'asset manager']],
  ['Security incident', 88, ['hack', 'exploit', 'breach', 'stolen', 'drained', 'attack', 'attacks', 'compromised', 'vulnerability', 'vulnerable', 'backdoor', 'security flaw', 'cryptography weakness', 'no longer safe']],
  ['Regulation', 78, ['regulator', 'regulation', 'court', 'lawsuit', 'sue', 'sued', 'charge', 'charges', 'charged', 'ban', 'bans', 'banned', 'approval', 'approved', 'ruling', 'legislation', 'congress', 'enforcement', 'settlement', 'register', 'licensed', 'license', 'liability', 'liable', 'restrict', 'restriction', 'block', 'blocks', 'crypto bill', 'digital asset bill', 'senate bill', 'house bill']],
  ['Exchange / stablecoin', 82, ['exchange', 'exchanges', 'stablecoin', 'stablecoins', 'depeg', 'reserve', 'withdrawals', 'custody', 'bankruptcy', 'insolvent']],
  ['Macro / rates', 68, ['federal reserve', 'fed', 'fomc', 'interest rate', 'rate cut', 'rate hike', 'inflation', 'cpi', 'jobs report', 'treasury yields', 'liquidity', 'monetary policy']],
  ['Market move', 55, ['bitcoin price', 'crypto market', 'market cap', 'rally', 'selloff', 'liquidation', 'surges', 'plunges', 'slides', 'record high', 'falls below', 'drops below', 'fear gauge', 'fear index', 'vix', 'volatility']],
  ['Institutional adoption', 58, ['adoption', 'partnership', 'launches', 'integrates', 'payment', 'institutional', 'buys bitcoin', 'bitcoin purchase', 'bitcoin purchases', 'purchase', 'joins the crypto asset register']],
  ['Network / protocol', 48, ['bitcoin network', 'upgrade', 'mainnet', 'protocol', 'validator', 'hard fork', 'scaling', 'outage']]
].freeze
POSITIVE = ['approved', 'approval', 'greenlight', 'clears', 'favorable', 'wins', 'settles', 'dismissed', 'inflows', 'record inflow', 'rate cut', 'cuts rates', 'dovish', 'eases', 'easing', 'adopts', 'adoption', 'integrates', 'launches', 'partnership', 'buys bitcoin', 'rally', 'surges', 'rises', 'gains', 'record high', 'upgrade', 'resolved', 'recovered', 'reopens', 'register', 'licensed', 'secure', 'strengthens', 'quantum-safe', 'tested', 'tests', 'delays ban'].freeze
NEGATIVE = ['rejected', 'denied', 'ban', 'bans', 'banned', 'lawsuit', 'sues', 'charges', 'crackdown', 'outflows', 'exchange inflows', 'rate hike', 'rate hikes', 'hikes rates', 'hike odds', 'hawkish', 'hotter inflation', 'exploit', 'hack', 'breach', 'stolen', 'drained', 'depeg', 'bankruptcy', 'insolvent', 'outage', 'halts', 'suspends', 'selloff', 'plunges', 'falls', 'drops', 'slides', 'liquidation', 'decline', 'losses', 'fraud', 'unsafe', 'weakened', 'weak', 'vulnerability', 'vulnerable', 'threat', 'backdoor', 'shelves', 'failure', 'risk', 'liable', 'liability', 'blocks'].freeze
SEVERE = ['billion', 'emergency', 'collapse', 'bankruptcy', 'insolvent', 'nationwide', 'ban', 'exploit', 'hack', 'halt', 'record outflow'].freeze
MILD = ['pilot', 'test', 'minor', 'proposal', 'considering', 'explores', 'talks', 'plans to'].freeze
CRYPTO_TERMS = ['crypto', 'cryptocurrency', 'bitcoin', 'btc', 'ethereum', 'ether', 'eth', 'solana', 'sol', 'xrp', 'ripple', 'stablecoin', 'digital asset', 'digital assets', 'blockchain', 'token', 'defi', 'etf'].freeze
MACRO_TERMS = ['federal reserve', 'fed', 'fomc', 'interest rate', 'rate cut', 'rate hike', 'inflation', 'cpi', 'treasury yields', 'monetary policy', 'liquidity'].freeze
ASSET_PATTERNS = {
  'BTC' => /\b(bitcoin|btc)\b/i, 'ETH' => /\b(ethereum|ether|eth)\b/i,
  'SOL' => /\b(solana|sol)\b/i, 'XRP' => /\b(xrp|ripple)\b/i,
  'BNB' => /\b(bnb|binance coin)\b/i, 'DOGE' => /\b(dogecoin|doge)\b/i
}.freeze

STATE = { articles: {}, status: {}, updated_at: nil, last_poll: 0 }
LOCK = Mutex.new

def strip_markup(value)
  CGI.unescapeHTML(value.to_s.gsub(/<[^>]*>/, ' ')).gsub(/\s+/, ' ').strip
end

require 'cgi'

def descendants(element, wanted)
  result = []
  visit = lambda do |node|
    node.elements.each do |child|
      result << child if child.name.to_s.split(':').last.downcase == wanted
      visit.call(child)
    end
  end
  visit.call(element)
  result
end

def first_text(element, names)
  names.each do |name|
    found = descendants(element, name).first
    return found.text.to_s.strip if found && found.text
  end
  ''
end

def outlet_weight(name, domain, feed)
  folded = "#{name} #{domain}".downcase
  return 1.5 if feed[:kind] == 'primary' || folded.include?('sec.gov') || folded.include?('federalreserve.gov')
  return 1.4 if ['reuters', 'associated press', 'apnews', 'bloomberg', 'financial times', 'wsj'].any? { |term| folded.include?(term) }
  return 1.15 if ['coindesk', 'cointelegraph', 'theblock', 'decrypt', 'bitcoin magazine'].any? { |term| folded.include?(term) }
  feed[:weight]
end

def parse_time(value)
  return Time.now.utc if value.to_s.empty?
  Time.parse(value).utc
rescue ArgumentError, TypeError
  Time.now.utc
end

def parse_feed(payload, feed)
  document = REXML::Document.new(payload)
  entries = []
  walk = lambda do |node|
    node.elements.each do |child|
      local = child.name.to_s.split(':').last.downcase
      entries << child if %w[item entry].include?(local)
      walk.call(child)
    end
  end
  walk.call(document.root)
  entries.first(50).map do |node|
    title = strip_markup(first_text(node, ['title']))
    next if title.empty?
    link_node = descendants(node, 'link').first
    link = link_node ? (link_node.attributes['href'] || link_node.text.to_s).strip : ''
    source_node = descendants(node, 'source').first
    source = source_node && !source_node.text.to_s.strip.empty? ? strip_markup(source_node.text) : feed[:name]
    source_url = source_node ? source_node.attributes['url'].to_s : ''
    domain = URI.parse(source_url).host.to_s.downcase rescue ''
    domain = URI.parse(link).host.to_s.downcase rescue '' if domain.empty?
    domain = URI.parse(feed[:url]).host.to_s.downcase if domain.empty?
    summary = strip_markup(first_text(node, %w[description summary encoded content]))[0, 600]
    published = first_text(node, %w[pubdate published updated date])
    time = parse_time(published)
    time = Time.now.utc if time > Time.now.utc
    { key: link.empty? ? Digest::SHA1.hexdigest(title.downcase) : link.split('#').first,
      title: title, summary: summary, url: link, published: time.iso8601,
      source: source, domain: domain, feed: feed[:name], feed_kind: feed[:kind],
      weight: outlet_weight(source, domain, feed) }
  end.compact
rescue REXML::ParseException => error
  raise error
end

def poll_one(feed)
  uri = URI.parse(feed[:url])
  http = Net::HTTP.new(uri.host, uri.port)
  http.use_ssl = uri.scheme == 'https'
  http.open_timeout = 14
  http.read_timeout = 14
  request = Net::HTTP::Get.new(uri.request_uri)
  request['User-Agent'] = 'CryptoImpactPilot/0.1 (local RSS reader)'
  request['Accept'] = 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
  response = http.request(request)
  raise "HTTP #{response.code}" unless response.is_a?(Net::HTTPSuccess)
  [parse_feed(response.body.to_s, feed), 'OK']
rescue StandardError => error
  [[], error.message.to_s[0, 120]]
end

def poll_all
  workers = FEEDS.map { |feed| Thread.new { poll_one(feed) } }
  results = workers.map(&:value)
  collected = []
  statuses = {}
  FEEDS.each_with_index do |feed, index|
    items, status = results[index]
    collected.concat(items)
    statuses[feed[:name]] = { ok: status == 'OK', message: status, count: items.length }
  end
  LOCK.synchronize do
    collected.each do |item|
      old = STATE[:articles][item[:key]]
      if old
        old[:summary] = item[:summary] if old[:summary].to_s.empty?
        next
      end
      STATE[:articles][item[:key]] = item
    end
    if STATE[:articles].length > 700
      keep = STATE[:articles].values.sort_by { |item| item[:published] }.last(500)
      STATE[:articles] = keep.each_with_object({}) { |item, index| index[item[:key]] = item }
    end
    STATE[:status] = statuses
    STATE[:updated_at] = Time.now.utc.iso8601
    STATE[:last_poll] = Time.now.to_f
  end
end

def contains_any?(text, terms)
  terms.any? do |term|
    escaped = term.split(/\s+/).map { |part| Regexp.escape(part) }.join('[^a-z0-9]+')
    !!(text =~ /(?<![a-z0-9])#{escaped}(?![a-z0-9])/i)
  end
end

def classify(text, item)
  lowered = text.downcase
  headline = item[:title].downcase
  category = nil
  base = nil
  CATEGORIES.each do |label, weight, terms|
    if contains_any?(headline, terms)
      category = label
      base = weight
      break
    end
  end
  if category.nil?
    CATEGORIES.each do |label, weight, terms|
      if contains_any?(lowered, terms)
        category = label
        base = weight
        break
      end
    end
  end
  return nil unless category
  if category == 'ETF / fund flows' && contains_any?(lowered, ['exchange inflow', 'exchange inflows', 'exchange deposits'])
    category = 'Exchange / stablecoin'
    base = 82
  end
  relevant = contains_any?(lowered, CRYPTO_TERMS)
  relevant = true if item[:feed_kind] == 'primary' && category == 'Macro / rates' && contains_any?(lowered, MACRO_TERMS)
  relevant = true if item[:feed_kind] == 'primary' && category == 'Regulation' && contains_any?(lowered, %w[crypto digital asset bitcoin token])
  return nil unless relevant
  positive_hits = POSITIVE.count { |term| contains_any?(lowered, [term]) }
  negative_hits = NEGATIVE.count { |term| contains_any?(lowered, [term]) }
  if contains_any?(lowered, ['exchange inflow', 'exchange inflows', 'exchange deposits'])
    direction = -1
  elsif contains_any?(lowered, ['delay', 'delays', 'delayed', 'postpone', 'postpones']) && contains_any?(lowered, ['ban', 'restriction', 'crackdown'])
    direction = 1
  elsif category == 'Market move' && contains_any?(lowered, ['fear', 'panic', 'selloff', 'vix', 'volatility'])
    direction = -1
  elsif positive_hits == negative_hits
    direction = -1 if category == 'Security incident'
    return nil unless direction
  else
    direction = positive_hits > negative_hits ? 1 : -1
  end
  severity = contains_any?(lowered, SEVERE) ? 1.2 : (contains_any?(lowered, MILD) ? 0.78 : 1.0)
  assets = ASSET_PATTERNS.each_with_object([]) { |(symbol, pattern), found| found << symbol if pattern.match?(lowered) }
  assets = ['MARKET'] if assets.empty?
  [category, base, direction, severity, assets]
end

def title_tokens(title)
  stop = %w[the and for with from after amid says said crypto bitcoin ethereum]
  title.downcase.scan(/[a-z0-9]{3,}/).reject { |token| stop.include?(token) }.to_set
end

def similar?(left, right)
  left_assets = left[:assets].to_set
  right_assets = right[:assets].to_set
  if left_assets != Set['MARKET'] && right_assets != Set['MARKET'] && (left_assets & right_assets).empty?
    return false
  end
  a = title_tokens(left[:item][:title])
  b = title_tokens(right[:item][:title])
  return false if a.empty? || b.empty?
  common = (a & b).length
  overlap = common.to_f / (a | b).length
  containment = common.to_f / [a.length, b.length].min
  return false if common < 3
  if left[:category] == right[:category]
    overlap >= 0.15 || containment >= 0.45
  else
    overlap >= 0.65 || containment >= 0.85
  end
end

def build_stories
  articles = LOCK.synchronize { STATE[:articles].values.dup }
  now = Time.now.utc
  candidates = []
  articles.each do |item|
    age = [(now - parse_time(item[:published])) / 3600.0, 0].max
    next if age > MAX_AGE_HOURS
    result = classify("#{item[:title]} #{item[:summary]}", item)
    next unless result
    category, base, direction, severity, assets = result
    candidates << { item: item, category: category, base: base, direction: direction, severity: severity, assets: assets, age: age }
  end
  candidates.sort_by! { |entry| entry[:age] }
  groups = []
  candidates.each do |candidate|
    group = groups.find { |existing| similar?(candidate, existing.first) }
    group ? group << candidate : groups << [candidate]
  end
  stories = groups.map do |group|
    publishers = {}
    group.each do |entry|
      key = entry[:item][:domain].to_s.empty? ? entry[:item][:source].downcase : entry[:item][:domain]
      publishers[key] = [publishers[key] || 0, entry[:item][:weight]].max
    end
    support = publishers.values.sum
    coverage = [(100 * (1 - Math.exp(-support / 3.4))).round, 100].min
    publisher_votes = Hash.new { |hash, key| hash[key] = [] }
    group.each do |entry|
      key = entry[:item][:domain].to_s.empty? ? entry[:item][:source].downcase : entry[:item][:domain]
      publisher_votes[key] << entry[:direction]
    end
    direction_sum = publisher_votes.sum do |key, votes|
      (votes.sum.to_f / votes.length) * publishers[key]
    end
    direction = direction_sum >= 0 ? 1 : -1
    agreement = direction_sum.abs / [support, 0.01].max
    lead = group.first
    freshness = [0.55, Math.exp(-lead[:age] / 84)].max
    breadth = 0.55 + 0.45 * coverage / 100.0
    score = [100, (lead[:base] * lead[:severity] * breadth * [0.35, agreement].max * freshness).round].min
    latest = lead[:item]
    outlets = group.map { |entry| entry[:item][:source] }.uniq.sort_by(&:downcase)
    assets = group.flat_map { |entry| entry[:assets] }.uniq.reject { |asset| asset == 'MARKET' }.sort
    assets = ['Market-wide'] if assets.empty?
    {
      id: Digest::SHA1.hexdigest("#{latest[:title]}#{latest[:published]}")[0, 12],
      title: latest[:title], summary: latest[:summary], url: latest[:url], published: latest[:published], age_hours: lead[:age].round(1),
      category: lead[:category], direction: direction > 0 ? 'bullish' : 'bearish', score: direction * score,
      coverage: coverage, outlet_count: publishers.length, outlets: outlets, assets: assets,
      rationale: "#{lead[:category]} event; #{direction > 0 ? 'positive' : 'negative'} language in coverage",
      score_inputs: ["#{lead[:category]} base: #{lead[:base]}", "#{publishers.length} independent #{publishers.length == 1 ? 'outlet' : 'outlets'}: coverage #{coverage}%", "Freshness: #{(freshness * 100).round}%"]
    }
  end
  stories.sort_by { |story| [-story[:score].abs, story[:published]] }
end

