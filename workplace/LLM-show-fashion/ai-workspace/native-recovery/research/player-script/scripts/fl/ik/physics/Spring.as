package fl.ik.physics
{
   import flash.geom.Point;
   
   public class Spring
   {
      
      private var m_id:*;
      
      private var m_world:World;
      
      private var m_pffLib:*;
      
      private var m_obj0:PhysObj = null;
      
      private var m_obj1:PhysObj = null;
      
      public function Spring()
      {
         super();
         this.m_world = null;
         this.m_pffLib = null;
         this.m_id = null;
      }
      
      internal function create(param1:World, param2:PhysObj, param3:Point, param4:PhysObj, param5:Point, param6:Number, param7:Number, param8:Number) : void
      {
         this.m_world = param1;
         this.m_pffLib = param1.getPFFLib();
         this.m_obj0 = param2;
         this.m_obj1 = param4;
         var _loc9_:* = param4 == null ? null : param4.getID();
         this.m_id = this.m_pffLib.addSpring(param1.getID(),param2.getID(),param3.x,param3.y,_loc9_,param5.x,param5.y,param6,param7,param8);
      }
      
      public function getID() : *
      {
         return this.m_id;
      }
      
      public function getObject(param1:int) : PhysObj
      {
         var _loc2_:PhysObj = null;
         var _loc3_:Array = this.m_pffLib.getSpringData(this.m_id);
         if(param1 == 0)
         {
            _loc2_ = this.m_world.getObjectFromID(_loc3_[0]);
         }
         else if(param1 == 1)
         {
            _loc2_ = this.m_world.getObjectFromID(_loc3_[3]);
         }
         return _loc2_;
      }
      
      public function setObject(param1:int, param2:PhysObj) : *
      {
         var _loc3_:Array = this.m_pffLib.getSpringData(this.m_id);
         var _loc4_:* = new Point();
         var _loc5_:PhysObj = null;
         if(param1 == 0)
         {
            _loc5_ = this.m_obj0;
            _loc4_.x = _loc3_[1];
            _loc4_.y = _loc3_[2];
         }
         else
         {
            _loc5_ = this.m_obj1;
            _loc4_.x = _loc3_[4];
            _loc4_.y = _loc3_[5];
         }
         var _loc6_:Point = _loc5_ != null ? _loc5_.objToWorld(_loc4_) : _loc4_.clone();
         if(param2 != null)
         {
            _loc4_ = param2.worldToObj(_loc6_);
         }
         else
         {
            _loc4_ = _loc6_;
         }
         if(param1 == 0)
         {
            _loc3_[0] = param2 != null ? param2.getID() : null;
            this.m_obj0 = param2;
            _loc3_[1] = _loc4_.x;
            _loc3_[2] = _loc4_.y;
         }
         else
         {
            _loc3_[3] = param2 != null ? param2.getID() : null;
            this.m_obj1 = param2;
            _loc3_[4] = _loc4_.x;
            _loc3_[5] = _loc4_.y;
         }
         this.m_pffLib.setSpringData(this.m_id,_loc3_[0],_loc3_[1],_loc3_[2],_loc3_[3],_loc3_[4],_loc3_[5],_loc3_[6],_loc3_[7],_loc3_[8]);
      }
      
      public function getStrength() : Number
      {
         var _loc1_:Array = this.m_pffLib.getSpringData(this.m_id);
         return Number(_loc1_[7]);
      }
      
      public function setStrength(param1:Number) : void
      {
         var _loc2_:Array = this.m_pffLib.getSpringData(this.m_id);
         _loc2_[7] = param1;
         this.m_pffLib.setSpringData(this.m_id,_loc2_[0],_loc2_[1],_loc2_[2],_loc2_[3],_loc2_[4],_loc2_[5],_loc2_[6],_loc2_[7],_loc2_[8]);
      }
      
      public function getLength() : Number
      {
         var _loc1_:Array = this.m_pffLib.getSpringData(this.m_id);
         return Number(_loc1_[6]);
      }
      
      public function setLength(param1:Number) : void
      {
         var _loc2_:Array = this.m_pffLib.getSpringData(this.m_id);
         _loc2_[6] = param1;
         this.m_pffLib.setSpringData(this.m_id,_loc2_[0],_loc2_[1],_loc2_[2],_loc2_[3],_loc2_[4],_loc2_[5],_loc2_[6],_loc2_[7],_loc2_[8]);
      }
      
      public function getPoint(param1:int) : Point
      {
         var _loc2_:Array = this.m_pffLib.getSpringData(this.m_id);
         var _loc3_:int = param1 == 0 ? 1 : 4;
         return new Point(_loc2_[_loc3_],_loc2_[_loc3_ + 1]);
      }
      
      public function setPoint(param1:Point, param2:int) : void
      {
         var _loc3_:Array = this.m_pffLib.getSpringData(this.m_id);
         var _loc4_:int = param2 == 0 ? 1 : 4;
         _loc3_[_loc4_] = param1.x;
         _loc3_[_loc4_ + 1] = param1.y;
         this.m_pffLib.setSpringData(this.m_id,_loc3_[0],_loc3_[1],_loc3_[2],_loc3_[3],_loc3_[4],_loc3_[5],_loc3_[6],_loc3_[7],_loc3_[8]);
      }
   }
}

