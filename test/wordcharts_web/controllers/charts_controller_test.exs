defmodule WordchartsWeb.ChartControllerTest do
  use WordchartsWeb.ConnCase

  import Wordcharts.ChartsFixtures

  alias Wordcharts.Charts

  @create_attrs %{name: "some name", settings: %{}, language: "de"}
  @update_attrs %{name: "some updated name", settings: %{}}

  # WordCharts is in read-only maintenance mode: charts can be read, but not
  # created, changed or deleted.

  describe "show chart" do
    setup [:create_chart]

    test "renders chart with words", %{chart: %{id: id, admin_url_id: admin_url_id} = chart} do
      Charts.create_word(%{name: "test", chart_id: id, value: 1})

      conn =
        build_conn()
        |> put_req_header("admin-url-id", admin_url_id)
        |> get(Routes.chart_path(build_conn(), :show, chart))

      assert %{"id" => ^id, "name" => "some name"} = json_response(conn, 200)
    end

    test "renders unauthorized when missing admin id", %{conn: conn, chart: chart} do
      conn = get(conn, Routes.chart_path(conn, :show, chart))
      assert conn.status == 401
    end
  end

  describe "create chart" do
    test "is rejected in read-only mode", %{conn: conn} do
      conn = post(conn, Routes.chart_path(conn, :create), chart: @create_attrs)

      assert json_response(conn, 403)["errors"]["detail"] =~ "read-only"
    end
  end

  describe "update chart" do
    setup [:create_chart]

    test "is rejected in read-only mode", %{chart: %{admin_url_id: admin_url_id} = chart} do
      conn =
        build_conn()
        |> put_req_header("admin-url-id", admin_url_id)
        |> put(Routes.chart_path(build_conn(), :update, chart), chart: @update_attrs)

      assert json_response(conn, 403)
      assert Charts.get_chart!(chart.id).name == "some name"
    end
  end

  describe "delete chart" do
    setup [:create_chart]

    test "is rejected in read-only mode", %{chart: %{id: id, admin_url_id: admin_url_id}} do
      conn =
        build_conn()
        |> put_req_header("admin-url-id", admin_url_id)
        |> delete(Routes.chart_path(build_conn(), :delete, id))

      assert json_response(conn, 403)
      assert Charts.get_chart!(id)
    end
  end

  describe "clear chart words" do
    setup [:create_chart]

    test "is rejected in read-only mode", %{chart: %{id: id, admin_url_id: admin_url_id}} do
      Charts.create_word(%{name: "test", chart_id: id, value: 1})

      conn =
        build_conn()
        |> put_req_header("admin-url-id", admin_url_id)
        |> delete(Routes.chart_path(build_conn(), :clear, id))

      assert json_response(conn, 403)
      assert [%{name: "test"}] = Charts.list_words(id)
    end
  end

  defp create_chart(_) do
    chart = chart_fixture()
    %{chart: chart}
  end
end
