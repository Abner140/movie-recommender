#!/bin/bash

$HADOOP_HOME/bin/hdfs datanode &
$HADOOP_HOME/bin/yarn nodemanager &

tail -f /dev/null
