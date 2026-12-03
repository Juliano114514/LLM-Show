package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Point;
   import flash.net.*;
   
   public class ContourPoint
   {
      
      private var m_index:int = -1;
      
      private var m_pt:Point = null;
      
      private var m_connectionArray:Array = new Array();
      
      private var m_nextTan:ContourPoint = null;
      
      private var m_prevTan:ContourPoint = null;
      
      public function ContourPoint()
      {
         super();
      }
      
      public function getPrevTan() : ContourPoint
      {
         return this.m_prevTan;
      }
      
      public function getNextTan() : ContourPoint
      {
         return this.m_nextTan;
      }
      
      public function getPoint() : *
      {
         var _loc1_:Point = null;
         if(this.m_pt == null)
         {
            _loc1_ = new Point();
         }
         else
         {
            _loc1_ = this.m_pt.clone();
         }
         return _loc1_;
      }
      
      public function setPoint(param1:Point) : *
      {
         this.m_pt = new Point(param1.x,param1.y);
      }
      
      internal function getIndex() : int
      {
         return this.m_index;
      }
      
      public function numConnections() : int
      {
         return this.m_connectionArray.length;
      }
      
      public function getConnectionLineIndex(param1:int) : int
      {
         IKUtils.ASSERT(param1 >= 0 && param1 < this.m_connectionArray.length,"invalid connection inContourPoint::getConnectionIndex: " + param1);
         return this.m_connectionArray[param1].getLineIndex();
      }
      
      public function setNodeForConnection(param1:int, param2:IKShapeNode) : *
      {
         IKUtils.ASSERT(param1 >= 0 && param1 < this.m_connectionArray.length,"invalid connection inContourPoint::getConnectionIndex: " + param1);
         var _loc3_:ConnectionData = this.m_connectionArray[param1];
         _loc3_.setNode(param2);
         if(this.m_prevTan != null)
         {
            this.m_prevTan.setNodeForConnection(param1,param2);
         }
         if(this.m_nextTan != null)
         {
            this.m_nextTan.setNodeForConnection(param1,param2);
         }
      }
      
      public function loadXML(param1:XML) : *
      {
         var conNode:XML = null;
         var con:ConnectionData = null;
         var tanList:XMLList = null;
         var len:* = undefined;
         var i:* = undefined;
         var tanNode:XML = null;
         var name:String = null;
         var prevCon:ConnectionData = null;
         var nextCon:ConnectionData = null;
         var ptNode:XML = param1;
         IKUtils.print("ContourPoint::loadXML");
         IKUtils.incTraceIndent();
         try
         {
            this.m_index = ptNode.attribute("index");
            IKUtils.print("index: " + this.m_index);
            for each(conNode in ptNode.elements())
            {
               con = new ConnectionData();
               con.loadXML(conNode);
               tanList = conNode.elements();
               len = tanList.length();
               i = 0;
               while(i < len)
               {
                  tanNode = tanList[i];
                  name = tanNode.name();
                  if(name == "prev")
                  {
                     if(this.m_prevTan == null)
                     {
                        this.m_prevTan = new ContourPoint();
                     }
                     prevCon = new ConnectionData();
                     prevCon.loadXML(tanNode);
                     this.m_prevTan.addConnection(prevCon);
                     prevCon.setLineIndex(con.getLineIndex());
                  }
                  else if(name == "next")
                  {
                     if(this.m_nextTan == null)
                     {
                        this.m_nextTan = new ContourPoint();
                     }
                     nextCon = new ConnectionData();
                     nextCon.loadXML(tanNode);
                     nextCon.setLineIndex(con.getLineIndex());
                     this.m_nextTan.addConnection(nextCon);
                  }
                  i++;
               }
               this.m_connectionArray.push(con);
            }
         }
         catch(e:Error)
         {
            IKUtils.ASSERT(false,"Exception in ContourPoint::loadXML\n" + e);
         }
         IKUtils.decTraceIndent();
      }
      
      private function addConnection(param1:ConnectionData) : *
      {
         this.m_connectionArray.push(param1);
      }
      
      public function evaluate() : Point
      {
         var _loc3_:* = undefined;
         var _loc4_:ConnectionData = null;
         var _loc5_:Point = null;
         var _loc1_:Point = new Point();
         var _loc2_:int = int(this.m_connectionArray.length);
         if(_loc2_ > 0)
         {
            _loc3_ = 0;
            while(_loc3_ < _loc2_)
            {
               _loc4_ = this.m_connectionArray[_loc3_];
               _loc5_ = _loc4_.evaluate();
               _loc1_.x += _loc5_.x * _loc4_.m_weight;
               _loc1_.y += _loc5_.y * _loc4_.m_weight;
               _loc3_++;
            }
         }
         else
         {
            _loc1_ = this.getPoint();
         }
         return _loc1_;
      }
   }
}

