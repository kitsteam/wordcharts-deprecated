defmodule WordchartsWeb.ChartChannelTest do
  use WordchartsWeb.ChannelCase, async: true
  alias WordchartsWeb.ChartChannel
  alias Wordcharts.Charts

  import Wordcharts.ChartsFixtures

  setup do
    %{chart: chart} = create_chart(%{})

    {:ok, _, socket} =
      WordchartsWeb.ChartSocket
      |> socket("", %{})
      |> subscribe_and_join(ChartChannel, "chart:" <> chart.id, %{})

    %{socket: socket, chart: chart}
  end

  test "list_words", %{socket: socket} do
    ref = push(socket, "list_words")
    assert_reply ref, :ok, []
  end

  test "list_words returns existing words", %{socket: socket, chart: chart} do
    Charts.create_word(%{name: "test", chart_id: chart.id, value: 1})

    ref = push(socket, "list_words")
    assert_reply ref, :ok, [%{name: "test", value: 1}]
  end

  # Wordcharts is in read-only maintenance mode. No event may modify a chart and
  # the NLP tagger must never be called (Mox raises on any unexpected call).
  for {{event, payload}, index} <-
        [
          {"new_words", %{"words" => "Test", "taggerActive" => true}},
          {"new_words", %{"words" => "Test", "taggerActive" => false}},
          {"clear_words", %{}},
          {"delete_word", %{"word_name" => "test"}},
          {"change_grammatical_category",
           %{"word_name" => "test", "grammatical_category" => "noun"}},
          {"update_chart", %{"settings" => %{"wordchartSettings" => %{"padding" => 2}}}},
          {"update_chart", %{"grammatical_search_filter" => ["noun"]}},
          {"update_chart", %{"language" => "de"}}
        ]
        |> Enum.with_index() do
    @event event
    @payload payload
    test "#{event} (case #{index}) is rejected in read-only mode", %{
      socket: socket,
      chart: chart
    } do
      Charts.create_word(%{
        name: "test",
        chart_id: chart.id,
        value: 1,
        grammatical_categories: ["misc"]
      })

      ref = push(socket, @event, Map.put(@payload, "admin_url_id", chart.admin_url_id))

      assert_reply ref, :error, %{reason: "read only"}
      refute_broadcast "update_word_list", _
      refute_broadcast "update_chart", _

      assert Charts.get_chart!(chart.id) == chart

      assert [%{name: "test", value: 1, grammatical_categories: ["misc"]}] =
               Charts.list_words(chart.id)
    end
  end

  defp create_chart(_) do
    chart = chart_fixture()
    %{chart: chart}
  end
end
