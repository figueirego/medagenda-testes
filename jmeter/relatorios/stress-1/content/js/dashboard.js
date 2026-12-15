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

    var data = {"OkPercent": 62.93553052548538, "KoPercent": 37.06446947451462};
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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.5905465223298418, 500, 1500, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [0.5511860174781523, 500, 1500, "02 Painel inicial"], "isController": false}, {"data": [0.6202662382373193, 500, 1500, "04 Médicos ativos"], "isController": false}, {"data": [0.6462601826709454, 500, 1500, "06 Agenda do dia (RNF03)"], "isController": false}, {"data": [0.6350144787644788, 500, 1500, "05 Horários livres (RNF03)"], "isController": false}, {"data": [0.19125, 500, 1500, "01 Login"], "isController": false}, {"data": [0.5839235887529513, 500, 1500, "03 Notificações não lidas"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 22817, 8457, 37.06446947451462, 7814.848533987834, 1, 65090, 386.0, 28091.000000000015, 30088.95, 35596.93000000001, 25.402632334833346, 48.17475485553832, 7.286962742870852], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["02 Painel inicial", 4806, 1903, 39.596337910944655, 8188.1581356637425, 4, 59563, 330.0, 28761.10000000003, 30049.65, 33683.90000000004, 5.3591978375870895, 17.288781214595396, 1.4357399276686709], "isController": false}, {"data": ["04 Médicos ativos", 4357, 1526, 35.02409915079183, 7872.444112921729, 2, 58993, 67.0, 27391.400000000005, 30158.799999999996, 39674.58000000005, 4.8850658480416005, 9.04970085173315, 1.4013470737956635], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 4051, 1278, 31.547765983707727, 6212.078499136008, 2, 65090, 39.0, 19704.000000000004, 25476.39999999998, 30913.320000000003, 4.559256833257927, 8.318265517412625, 1.4326053459424752], "isController": false}, {"data": ["05 Horários livres (RNF03)", 4144, 1358, 32.770270270270274, 6845.398407335908, 3, 49667, 60.0, 22108.0, 30024.0, 35439.85, 4.652609289724852, 5.662813239250104, 1.5452195464042764], "isController": false}, {"data": ["01 Login", 800, 600, 75.0, 16267.873749999999, 115, 31487, 16120.5, 30029.8, 30095.0, 30528.49, 1.2022969883963313, 2.667603781242814, 0.08050341114198677], "isController": false}, {"data": ["03 Notificações não lidas", 4659, 1792, 38.463189525649284, 8180.320240394934, 1, 64283, 117.0, 27707.0, 30171.0, 35734.6, 5.211001375731207, 6.135862544319796, 1.4597090062858613], "isController": false}]}, function(index, item){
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
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": [{"data": ["Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 6891, 81.48279531748847, 30.201165797431738], "isController": false}, {"data": ["404/Not Found", 21, 0.24831500532103584, 0.09203663934785467], "isController": false}, {"data": ["Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 28, 0.3310866737613811, 0.12271551913047289], "isController": false}, {"data": ["Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1517, 17.937803003429114, 6.648551518604549], "isController": false}]}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 22817, 8457, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 6891, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 1517, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 28, "404/Not Found", 21, "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": ["02 Painel inicial", 4806, 1903, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1476, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 418, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 9, "", "", "", ""], "isController": false}, {"data": ["04 Médicos ativos", 4357, 1526, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1269, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 249, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 8, "", "", "", ""], "isController": false}, {"data": ["06 Agenda do dia (RNF03)", 4051, 1278, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1121, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 154, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 3, "", "", "", ""], "isController": false}, {"data": ["05 Horários livres (RNF03)", 4144, 1358, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1157, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 175, "404/Not Found", 21, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 5, "", ""], "isController": false}, {"data": ["01 Login", 800, 600, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 394, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 206, "", "", "", "", "", ""], "isController": false}, {"data": ["03 Notificações não lidas", 4659, 1792, "Non HTTP response code: java.net.SocketException/Non HTTP response message: Connection reset", 1474, "Non HTTP response code: java.net.SocketTimeoutException/Non HTTP response message: Read timed out", 315, "Non HTTP response code: org.apache.http.NoHttpResponseException/Non HTTP response message: localhost:3001 failed to respond", 3, "", "", "", ""], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
