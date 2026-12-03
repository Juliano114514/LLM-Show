package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.Point;
   import flash.net.*;
   
   public class ConnectionData
   {
      
      private var m_lineIndex:int = -1;
      
      private var m_shapeNode:IKShapeNode = null;
      
      public var m_param:Number = 0;
      
      public var m_pDist:Number = 0;
      
      public var m_dist:Number = 0;
      
      public var m_weight:Number = 0;
      
      public function ConnectionData()
      {
         super();
      }
      
      public function getLineIndex() : int
      {
         return this.m_lineIndex;
      }
      
      public function setLineIndex(param1:int) : void
      {
         this.m_lineIndex = param1;
      }
      
      public function setNode(param1:IKShapeNode) : void
      {
         if(param1 != null)
         {
            IKUtils.ASSERT(param1.getID() == this.m_lineIndex,"invalid node to ConnectionData::setNode, lineIndex " + this.m_lineIndex + ", node id: " + param1.getID());
         }
         this.m_shapeNode = param1;
      }
      
      public function loadXML(param1:XML) : *
      {
         IKUtils.print("ConnextionData::loadXML");
         this.m_lineIndex = param1.attribute("id");
         this.m_param = param1.attribute("param");
         this.m_pDist = param1.attribute("pdist");
         this.m_dist = param1.attribute("dist");
         this.m_weight = param1.attribute("weight");
      }
      
      public function evaluate() : Point
      {
         var _loc2_:Point = null;
         var _loc3_:IKJoint = null;
         var _loc4_:Point = null;
         var _loc5_:Point = null;
         var _loc6_:Point = null;
         var _loc7_:* = undefined;
         var _loc8_:* = undefined;
         var _loc1_:Point = new Point();
         IKUtils.ASSERT(this.m_shapeNode != null,"no shape node for control point evaluation");
         if(this.m_shapeNode != null)
         {
            _loc2_ = this.m_shapeNode.getPos();
            _loc3_ = this.m_shapeNode.getParent();
            if(_loc3_ == null)
            {
               _loc1_ = _loc2_.clone();
            }
            else
            {
               _loc4_ = _loc3_.getPos();
               _loc5_ = IKUtils.interpolatePoints(_loc4_,_loc2_,this.m_param);
               _loc6_ = _loc2_.subtract(_loc4_);
               _loc7_ = _loc6_.length;
               if(IKUtils.FPSign(_loc7_) > 0)
               {
                  _loc8_ = new Point(-_loc6_.y,_loc6_.x);
                  _loc8_.normalize(this.m_pDist);
                  _loc1_ = _loc5_.add(_loc8_);
               }
               else
               {
                  _loc1_ = _loc2_.clone();
               }
            }
         }
         return _loc1_;
      }
   }
}

