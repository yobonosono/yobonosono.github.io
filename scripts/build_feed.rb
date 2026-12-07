#!/usr/bin/env ruby
# frozen_string_literal: true

require 'fileutils'
require 'json'
require_relative 'feed_engine'

poll_all
status, updated_at = LOCK.synchronize { [STATE[:status].dup, STATE[:updated_at]] }
data = {
  stories: build_stories,
  status: status,
  updated_at: updated_at,
  generated_at: Time.now.utc.iso8601,
  refresh_note: 'Scheduled approximately every 5 minutes; runs may be delayed.'
}

output = File.expand_path('../site/data/news.json', __dir__)
FileUtils.mkdir_p(File.dirname(output))
File.write(output, JSON.pretty_generate(data) + "\n")
puts "Wrote #{data[:stories].length} signals from #{status.values.count { |item| item[:ok] }} of #{status.length} responsive sources."
