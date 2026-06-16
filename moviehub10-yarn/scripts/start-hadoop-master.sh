#!/bin/bash

if [ ! -d "/opt/hadoop/data/nameNode/current" ]; then
    echo "Formatting HDFS NameNode..."
    $HADOOP_HOME/bin/hdfs namenode -format -force -nonInteractive
fi

$HADOOP_HOME/bin/hdfs namenode &
$HADOOP_HOME/bin/hdfs secondarynamenode &
$HADOOP_HOME/bin/yarn resourcemanager &

tail -f /dev/null
