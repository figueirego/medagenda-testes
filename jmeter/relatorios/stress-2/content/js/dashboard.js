/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = false;
var seriesFilter = "";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 56.14099552499311, "KoPercent": 43.85900447500689};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.4843702838545426, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.45581742630827166, 500, 1500, "02 Painel inicial"], "isController": false}, {"data": [0.5024552090245521, 500, 1500, "04 Médicos ativos"], "isController": false}, {"data": [0.4986797562626947, 500, 1500, "06 Agenda do dia (RNF03)"], "isController": false}, {"data": [0.4879421221864952, 500, 1500, "05 Horários livres (RNF03)"], "isController": false}, {"data": [0.081875, 500, 1500, "01 Login"], "isController": false}, {"data": [0.49911364979318495, 500, 1500, "03 Notificações não lidas"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 76201, 33421, 43.85900447500689, 1376.3715305573621, 0, 34211, 7.0, 103.0, 210.0, 588.0, 85.06436675879992, 90.38137588900585, 29.234282834191408], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02 Painel inicial", 15402, 6785, 44.052720425918714, 1771.3443059342987, 0, 32439, 36.0, 2912.3000000000065, 13577.299999999974, 30022.0, 17.30069991339541, 40.62357966990844, 5.699141406291245], "isController": false}, {"data": ["04 Médicos ativos", 15070, 6566, 43.57000663570007, 1100.4610484406073, 0, 31207, 19.0, 1478.0, 6221.599999999948, 23573.449999999997, 17.02801769919504, 17.205050079829427, 5.6260315891196955], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 14770, 6458, 43.723764387271494, 955.5444820582233, 0, 34211, 18.0, 1047.8999999999996, 4205.699999999993, 23624.109999999942, 16.79046365325021, 17.472012282218476, 5.85368880418818], "isController": false}, {"data": ["05 Horários livres (RNF03)", 14928, 6652, 44.560557341907824, 1056.2175777063337, 0, 31169, 21.0, 1432.1000000000004, 5163.549999999999, 23604.269999999968, 16.92707004527719, 8.377295538274705, 6.38844559933598], "isController": false}, {"data": ["01 Login", 800, 324, 40.5, 16886.55000000001, 122, 33158, 16034.5, 30029.0, 30082.9, 30711.670000000002, 1.260414172096951, 2.102997661242422, 0.20073849684975234], "isController": false}, {"data": ["03 Notificações não lidas", 15231, 6636, 43.56903683277526, 1157.1693257172888, 0, 32071, 20.0, 1621.800000000001, 6661.799999999997, 24525.360000000015, 17.15364966956334, 6.171507522600674, 5.884256603031705], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 683, 2.0436252655515994, 0.8963136966706474], "isController": false}, {"data": ["401/Unauthorized", 30911, 92.48975195236528, 40.56508444771066], "isController": false}, {"data": ["404/Not Found", 114, 0.34110289937464466, 0.14960433590110367], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 560, 1.6755931899105352, 0.7348984921457724], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1153, 3.4499266927979413, 1.5131035025787063], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 76201, 33421, "401/Unauthorized", 30911, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1153, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 683, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 560, "404/Not Found", 114], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02 Painel inicial", 15402, 6785, "401/Unauthorized", 6229, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 367, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 114, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 75, "", ""], "isController": false}, {"data": ["04 Médicos ativos", 15070, 6566, "401/Unauthorized", 6152, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 208, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 105, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 101, "", ""], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 14770, 6458, "401/Unauthorized", 6154, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 112, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 108, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 84, "", ""], "isController": false}, {"data": ["05 Horários livres (RNF03)", 14928, 6652, "401/Unauthorized", 6206, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 121, "404/Not Found", 114, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 112, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 99], "isController": false}, {"data": ["01 Login", 800, 324, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 324, "", "", "", "", "", "", "", ""], "isController": false}, {"data": ["03 Notificações não lidas", 15231, 6636, "401/Unauthorized", 6170, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 217, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 133, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 116, "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
